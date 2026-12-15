const http = require("http");
const fs = require("fs");
const path = require("path");

const host = "127.0.0.1";
const port = Number(process.env.PORT) || 4173;
const root = __dirname;
const dataDir = path.join(root, "data");
const ordersFile = path.join(dataDir, "orders.json");

fs.mkdirSync(dataDir, { recursive: true });
if (!fs.existsSync(ordersFile)) fs.writeFileSync(ordersFile, "[]");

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
