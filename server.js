const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const host = "127.0.0.1";
const port = Number(process.env.PORT) || 4173;
const root = __dirname;
const dataDir = path.join(root, "data");
const ordersFile = path.join(dataDir, "orders.json");
const usersFile = path.join(dataDir, "users.json");

fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(ordersFile)) fs.writeFileSync(ordersFile, "[]");
if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, "[]");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function sendJson(response, status, value) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(value));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 100_000) {
        reject(new Error("Request body too large"));
        request.destroy();
      }
    });
    request.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });
}

function readOrders() {
  try {
    const orders = JSON.parse(fs.readFileSync(ordersFile, "utf8"));
    return Array.isArray(orders) ? orders : [];
  } catch {
    return [];
  }
}

function readUsers() {
  const users = JSON.parse(fs.readFileSync(usersFile, "utf8"));
  if (!Array.isArray(users)) throw new Error("User data must be a JSON array.");
  return users;
}

function accountError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function createAccount(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw accountError("Invalid registration data.");
  }

  const required = ["name", "phone", "email", "dateOfBirth", "gender", "address", "city", "state"];
  for (const field of required) {
    if (typeof data[field] !== "string" || !data[field].trim()) {
      throw accountError(`Missing required field: ${field}`);
    }
  }

  const account = {
    name: data.name.trim(),
    phone: data.phone.trim(),
    email: data.email.trim().toLowerCase(),
    dateOfBirth: data.dateOfBirth.trim(),
    gender: data.gender.trim(),
    address: data.address.trim(),
    city: data.city.trim(),
    state: data.state.trim(),
  };

  if (account.name.length > 100 || account.address.length > 200 ||
      account.city.length > 100 || account.state.length > 100) {
    throw accountError("One or more fields exceed the allowed length.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account.email) || account.email.length > 254) {
    throw accountError("Invalid email address.");
  }
  if (!/^[0-9+\-() ]{7,20}$/.test(account.phone)) {
    throw accountError("Enter a valid mobile number.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(account.dateOfBirth) ||
      Number.isNaN(Date.parse(`${account.dateOfBirth}T00:00:00.000Z`)) ||
      new Date(`${account.dateOfBirth}T00:00:00.000Z`).toISOString().slice(0, 10) !== account.dateOfBirth ||
      account.dateOfBirth > new Date().toISOString().slice(0, 10)) {
    throw accountError("Enter a valid date of birth.");
  }
  if (!["Female", "Male", "Non-binary", "Prefer not to say"].includes(account.gender)) {
    throw accountError("Select a valid gender.");
  }
  if (typeof data.password !== "string" || data.password.length < 8 || data.password.length > 128) {
    throw accountError("Password must be between 8 and 128 characters.");
  }
  if (data.password !== data.confirmPassword) {
    throw accountError("Passwords do not match.");
  }
  if (data.termsAccepted !== true) {
    throw accountError("You must accept the terms and conditions.");
  }

  const users = readUsers();
  if (users.some((user) => user.email === account.email)) {
    throw accountError("An account with this email already exists.", 409);
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const passwordHash = crypto.scryptSync(data.password, salt, 64).toString("hex");
  const createdAt = new Date().toISOString();
  const user = {
    id: `HMU-${crypto.randomBytes(8).toString("hex")}`,
    createdAt,
    termsAcceptedAt: createdAt,
    ...account,
    passwordSalt: salt,
    passwordHash,
  };

  users.push(user);
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
  return { id: user.id, createdAt, name: user.name, email: user.email };
}

function createOrder(data) {
  if (!Array.isArray(data.items) || data.items.length === 0) {
    throw new Error("Order must contain at least one item.");
  }

  const required = ["name", "email", "phone", "country", "address", "city", "state", "postal"];
  for (const field of required) {
    if (typeof data[field] !== "string" || !data[field].trim()) {
      throw new Error(`Missing required field: ${field}`);
    }
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    throw new Error("Invalid email address.");
  }

  const payment = data.payment === "Card" ? "Card" : "Cash on delivery";
  const normalizedItems = data.items.map((item) => ({
    id: String(item.id || ""),
    name: String(item.name || ""),
    quantity: Math.max(1, Math.min(99, Number.parseInt(item.quantity, 10) || 1)),
    unitPrice: Math.max(0, Number(item.unitPrice) || 0),
  }));

  const subtotal = normalizedItems.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0
  );

  const now = new Date();
  const order = {
    id: `HM-${String(Date.now()).slice(-6)}`,
    createdAt: now.toISOString(),
    customer: {
      name: data.name.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      country: data.country.trim(),
      address: data.address.trim(),
      address2: typeof data.address2 === "string" ? data.address2.trim() : "",
      city: data.city.trim(),
      state: data.state.trim(),
      postal: data.postal.trim(),
    },
    items: normalizedItems,
    payment,
    subtotal,
    delivery: 0,
    total: subtotal,
  };

  return order;
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || `${host}:${port}`}`);

  if (request.method === "POST" && url.pathname === "/api/accounts") {
    try {
      const data = await readJson(request);
      const account = createAccount(data);
      sendJson(response, 201, { account });
    } catch (error) {
      const status = error.statusCode || (error.message === "Invalid JSON" ? 400 : 500);
      if (status === 500) console.error("Account registration failed.", error);
      sendJson(response, status, {
        error: status === 500 ? "Could not create the account." : error.message,
      });
    }
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/orders") {
    try {
      const data = await readJson(request);
      const order = createOrder(data);
      const orders = readOrders();
      orders.push(order);
      fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2));
      sendJson(response, 201, { order });
    } catch (error) {
      sendJson(response, 400, { error: error.message });
    }
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/orders") {
    sendJson(response, 200, { orders: readOrders() });
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    sendJson(response, 405, { error: "Method not allowed" });
    return;
  }

  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = path.resolve(root, `.${requestedPath}`);
  if (!filePath.startsWith(root + path.sep) && filePath !== path.join(root, "index.html")) {
    sendJson(response, 403, { error: "Forbidden" });
    return;
  }
  if (filePath.toLowerCase() === usersFile.toLowerCase()) {
    sendJson(response, 403, { error: "Forbidden" });
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      sendJson(response, 404, { error: "Not found" });
      return;
    }
    const extension = path.extname(filePath);
    response.writeHead(200, { "Content-Type": mimeTypes[extension] || "application/octet-stream" });
    response.end(request.method === "HEAD" ? undefined : content);
  });
});

server.listen(port, host, () => {
  console.log(`Homora store running at http://${host}:${port}`);
});
