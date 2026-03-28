const express = require("express");
const cors = require("cors");
const multer = require("multer");
require("dotenv").config();
const axios = require("axios");



const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: "uploads/" });

app.post("/upload", upload.single("audio"), async (req, res) => {
  console.log("worling");
  try {
    const filePath = req.file.path;

    // 🔹 Step 1: Upload file to AssemblyAI
    const uploadRes = await axios({
      method: "post",
      url: "https://api.assemblyai.com/v2/upload",
      headers: {
        authorization: process.env.ASSEMBLY_API_KEY,
      },
      data: fs.createReadStream(filePath),
    });

    const audio_url = uploadRes.data.upload_url;

    // 🔹 Step 2: Request transcription
    const transcriptRes = await axios.post(
  "https://api.assemblyai.com/v2/transcript",
  {
    audio_url: audio_url,
    speech_models: ["universal-2"] // ✅ ADD THIS LINE
  },
  {
    headers: {
      authorization: process.env.ASSEMBLY_API_KEY,
      "content-type": "application/json",
    },
  }
);

    const transcriptId = transcriptRes.data.id;

    // 🔹 Step 3: Poll until done
    let transcriptText = "";

    while (true) {
      const polling = await axios.get(
        `https://api.assemblyai.com/v2/transcript/${transcriptId}`,
        {
          headers: {
            authorization: process.env.ASSEMBLY_API_KEY,
          },
        }
      );

      if (polling.data.status === "completed") {
        transcriptText = polling.data.text;
        break;
      }

      if (polling.data.status === "error") {
        throw new Error("Transcription failed");
      }

      // wait 3 sec
      await new Promise((r) => setTimeout(r, 3000));
    }

    console.log("Transcript:", transcriptText);

    // 🔹 Step 4: (TEMP) Convert to tasks (mock or Gemini later)

const geminiRes = await axios.post(
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
  {
    contents: [
      {
        parts: [
          {
            text: `
Extract:
- summary
- decisions
- tasks (task, owner, deadline)

Return JSON only:
{
  "summary": "",
  "decisions": [],
  "tasks": [
    { "task": "", "owner": "", "deadline": "" }
  ]
}

Text:
${transcriptText}
            `,
          },
        ],
      },
    ],
  },
  {
    params: {
      key: process.env.GEMINI_API_KEY,
    },
  }
);

const output =
  geminiRes.data.candidates[0].content.parts[0].text;

// clean response
const clean = output.replace(/```json|```/g, "").trim();

const result = JSON.parse(clean);

res.json(result);

  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "Error processing audio" });
  }
});

app.listen(5000, () => console.log("Server running on 5000"));