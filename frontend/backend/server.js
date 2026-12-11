
const express = require("express");
const cors = require("cors");
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = 5000;

const DATA_FILE = path.join(__dirname, "transactions.json");
const GROCERY_FILE = path.join(__dirname, "groceryRequests.json");

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      new URL(origin).hostname.endsWith(".app.github.dev") ||
      origin === "http://localhost:5173" ||
      origin === "https://localhost" ||
      origin === "capacitor://localhost"
    ) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));

app.use(express.json());

// Read JSON data
async function readFileData(file) {
  try {
    const data = await fs.readFile(file, "utf8");
    return JSON.parse(data);
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

// Save JSON data
async function writeFileData(file, data) {
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}

// Transaction functions
async function readTransactions() {
  return readFileData(DATA_FILE);
}

async function writeTransactions(transactions) {
  return writeFileData(DATA_FILE, transactions);
}

// Home route
app.get("/", (req, res) => {
  res.send("Smart Ration Management System Backend is Running!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Smart Ration Backend is Running!"
  });
});

// Synchronize offline transactions
app.post("/api/transactions/sync", async (req, res) => {
  try {
    const incoming = req.body.transactions;

    if (!Array.isArray(incoming)) {
      return res.status(400).json({
        success: false,
        message: "Transactions must be an array."
      });
    }

    const existing = await readTransactions();

    const existingMap = new Map(
      existing.map((transaction, index) => [
        transaction.id,
        index
      ])
    );

    let saved = 0;
    let updatedCount = 0;

    for (const transaction of incoming) {
      if (
        !transaction ||
        !transaction.id ||
        !(transaction.beneficiaryId || transaction.card)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid transaction data."
        });
      }

      const transactionId = transaction.id;
      const previousIndex = existingMap.get(transactionId);

      const syncedTransaction = {
        ...transaction,
        beneficiaryId:
          transaction.beneficiaryId || transaction.card,
        status: "Synced",
        serverReceivedAt:
          previousIndex !== undefined
            ? existing[previousIndex].serverReceivedAt ||
              new Date().toISOString()
            : new Date().toISOString()
      };

      if (previousIndex !== undefined) {
        existing[previousIndex] = {
          ...existing[previousIndex],
          ...syncedTransaction,
          status: "Synced"
        };

        updatedCount++;
      } else {
        existingMap.set(transactionId, existing.length);
        existing.push(syncedTransaction);
        saved++;
      }
    }

    await writeTransactions(existing);

    res.json({
      success: true,
      message: "Transactions synchronized successfully.",
      received: incoming.length,
      saved,
      updated: updatedCount,
      syncedIds: incoming.map((item) => item.id)
    });

  } catch (error) {
    console.error("Sync error:", error);

    res.status(500).json({
      success: false,
      message: "Could not synchronize transactions."
    });
  }
});

// View all saved transactions
app.get("/api/transactions", async (req, res) => {
  try {
    const transactions = await readTransactions();

    res.json({
      success: true,
      transactions
    });

  } catch (error) {
    console.error("Read transactions error:", error);

    res.status(500).json({
      success: false,
      message: "Could not read transactions."
    });
  }
});

// ------------------------------------
// GROCERY BENEFIT REQUEST SYSTEM
// ------------------------------------

// Submit a new Grocery Benefit request
app.post("/api/grocery-benefit-requests", async (req, res) => {
  try {
    const requestData = req.body;

    if (!requestData || typeof requestData !== "object" ||
        Array.isArray(requestData)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request data."
      });
    }

    const requests = await readFileData(GROCERY_FILE);

    const newRequest = {
      ...requestData,
      requestId: crypto.randomUUID(),
      status: "Pending",
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    requests.push(newRequest);

    await writeFileData(GROCERY_FILE, requests);

    res.status(201).json({
      success: true,
      message: "Grocery Benefit request submitted successfully.",
      request: newRequest
    });

  } catch (error) {
    console.error("Grocery request error:", error);

    res.status(500).json({
      success: false,
      message: "Could not submit Grocery Benefit request."
    });
  }
});

// View Grocery Benefit requests
app.get("/api/grocery-benefit-requests", async (req, res) => {
  try {
    const requests = await readFileData(GROCERY_FILE);

    res.json({
      success: true,
      requests
    });

  } catch (error) {
    console.error("Read grocery requests error:", error);

    res.status(500).json({
      success: false,
      message: "Could not read Grocery Benefit requests."
    });
  }
});

// Approve or reject a Grocery Benefit request
app.patch("/api/grocery-benefit-requests/:requestId", async (req, res) => {
  try {
    const { status, amount } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Approved or Rejected."
      });
    }

    let approvedAmount = null;

    if (status === "Approved") {
      approvedAmount = Number(amount);

      if (!Number.isFinite(approvedAmount) || approvedAmount <= 0) {
        return res.status(400).json({
          success: false,
          message: "A valid approved amount greater than zero is required."
        });
      }
    }

    const requests = await readFileData(GROCERY_FILE);

    const requestIndex = requests.findIndex(
      request => request.requestId === req.params.requestId
    );

    if (requestIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Grocery Benefit request not found."
      });
    }

    const now = new Date().toISOString();

    requests[requestIndex] = {
      ...requests[requestIndex],
      status,
      approvedAmount,
      approvedAt: status === "Approved" ? now : null,
      updatedAt: now
    };

    await writeFileData(GROCERY_FILE, requests);

    res.json({
      success: true,
      message: `Grocery Benefit request ${status.toLowerCase()}.`,
      request: requests[requestIndex]
    });

  } catch (error) {
    console.error("Update grocery request error:", error);

    res.status(500).json({
      success: false,
      message: "Could not update Grocery Benefit request."
    });
  }
});

// Start backend server
app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `Smart Ration Management System running on port ${PORT}`
  );
});
