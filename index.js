const express = require("express");
const fs = require("fs");
const path = require("path");
const cron = require("node-cron");

const app = express();
const PORT = 3000;

// Folder to store files
const FILE_DIR = path.join(__dirname, "files");

// Ensure the folder exists
if (!fs.existsSync(FILE_DIR)) {
  fs.mkdirSync(FILE_DIR);
}

// API to create a new file
app.get("/create-file", (req, res) => {
  const timestamp = Date.now();
  const fileName = `file_${timestamp}.txt`;
  const filePath = path.join(FILE_DIR, fileName);

  fs.writeFileSync(filePath, `This file was created at ${new Date(timestamp)}`);
  res.send(`File created: ${fileName}`);
});

// Cron job → runs at 10:15 AM IST every day
// (IST is UTC+5:30, so use TZ='Asia/Kolkata')
cron.schedule(
  "17 10 * * *", // min hour day month week
  () => {
    console.log("Cron job started at", new Date().toLocaleString("en-IN"));

    const now = Date.now();

    fs.readdir(FILE_DIR, (err, files) => {
      if (err) {
        console.error("Error reading files:", err);
        return;
      }

      files.forEach((file) => {
        const filePath = path.join(FILE_DIR, file);
        fs.stat(filePath, (err, stats) => {
          if (err) {
            console.error("Error getting file stats:", err);
            return;
          }

          const createdTime = stats.birthtimeMs;
          if (now - createdTime > 1 * 60 * 1000) {
            fs.unlink(filePath, (err) => {
              if (err) console.error("Error deleting file:", err);
              else console.log(`Deleted old file: ${file}`);
            });
          }
        });
      });
    });
  },
  {
    scheduled: true,
    timezone: "Asia/Kolkata", // ensures IST
  }
);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
