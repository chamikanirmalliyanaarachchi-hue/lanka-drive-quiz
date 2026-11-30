import fs from "fs";
import path from "path";
import { QUESTIONS, Question } from "../data/questions";

const VOICE_NAME = "Aoede";
const DELAY_MS = 7000;

function loadApiKeys(): string[] {
  let raw = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || "";
  if (!raw) {
    const envPath = path.join(process.cwd(), ".env.local");
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, "utf8");
      const match = content.match(
        /GEMINI_API_KEYS?\s*=\s*["']?([^\r\n"']+)["']?/
      );
      if (match) raw = match[1];
    }
  }

  const keys = raw
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  if (keys.length === 0) {
    throw new Error(".env.local file එකේ GEMINI_API_KEY එක හමු නොවුණි!");
  }
  return keys;
}

function makeNaturalSinhalaText(text: string): string {
  return text
    .replace(/\bSTOP\b/gi, "ස්ටොප්")
    .replace(/\bGive Way\b/gi, "ගිව් වේ")
    .replace(/\bLight Vehicle\b/gi, "ලයිට් වෙහිකල්")
    .replace(/\bHeavy Vehicle\b/gi, "හෙවි වෙහිකල්")
    .replace(/\bRed\b/gi, "රෙඩ්")
    .replace(/\bAmber\b/gi, "ඇම්බර්")
    .replace(/\bYellow\b/gi, "යෙලෝ")
    .replace(/\bGreen\b/gi, "ග්‍රීන්")
    .replace(/\bHorn\b/gi, "හෝන්")
    .replace(/\bBrake\b/gi, "බ්‍රේක්")
    .replace(/\bClutch\b/gi, "ක්ලච්")
    .replace(/\bGear\b/gi, "ගියර්")
    .replace(/\bABS\b/gi, "ඒ බී එස්")
    .replace(/\bPass\b/gi, "පාස්")
    .replace(/km\/h/gi, "කිලෝමීටර්")
    .replace(/(\d+(?:\.\d+)?)\s*m\b/gi, "මීටර් $1")
    .replace(/#/g, "අංක ")
    .replace(/\s+/g, " ")
    .trim();
}

function pcmToWav(pcmBuffer: Buffer, sampleRate = 24000): Buffer {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;

  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let currentKeyIdx = 0;

async function generateAudioFile(
  apiKeys: string[],
  rawText: string,
  outPath: string
): Promise<void> {
  if (fs.existsSync(outPath)) return;

  const cleanText = makeNaturalSinhalaText(rawText);
  const prompt = `Read this Sinhala driving test text aloud in a clear, warm Sri Lankan Sinhala accent. Output ONLY audio, do not add extra words:\n\n${cleanText}`;

  let consecutive429 = 0;
  let emptyRetries = 0;

  while (true) {
    const apiKey = apiKeys[currentKeyIdx];
    let res: Response;

    try {
      res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: VOICE_NAME,
                  },
                },
              },
            },
          }),
        }
      );
    } catch {
      console.log("⚠️ Network error — තත්පර 15කින් නැවත try කරයි...");
      await sleep(15000);
      continue;
    }

    if (res.status === 429) {
      consecutive429++;
      if (apiKeys.length > 1 && consecutive429 >= 2) {
        currentKeyIdx = (currentKeyIdx + 1) % apiKeys.length;
        consecutive429 = 0;
        console.log(`🔄 Key #${currentKeyIdx + 1} වෙත මාරු විය...`);
        await sleep(5000);
        continue;
      }

      if (consecutive429 >= 4) {
        console.log(
          "🛑 මෙම API Key එකේ අද දවසේ Free Quota (RPD) එක අවසන්. වෙනත් Google account එකකින් අලුත් Gemini API key එකක් .env.local එකට දමා නැවත run කරන්න."
        );
        process.exit(0);
      }

      console.log("⏳ Rate limit ආවා — තත්පර 45ක් ඉඳලා නැවත උත්සාහ කරයි...");
      await sleep(45000);
      continue;
    }

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`API Error (${res.status}): ${errText}`);
    }

    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const audioPart = parts.find((p: { inlineData?: { data?: string; mimeType?: string } }) => p?.inlineData?.data);
    const inlineData = audioPart?.inlineData;

    if (!inlineData?.data) {
      emptyRetries++;
      console.log(`⚠️ Empty audio response (${emptyRetries}/3) — තත්පර 10කින් නැවත try කරයි...`);
      if (emptyRetries >= 3) {
        console.log(`⏭️ මෙම file එක දැනට skip කර ඊළඟ එකට යයි: ${path.basename(outPath)}`);
        return;
      }
      await sleep(10000);
      continue;
    }

    consecutive429 = 0;
    const mimeType: string = inlineData.mimeType || "audio/pcm;rate=24000";
    const rateMatch = mimeType.match(/rate=(\d+)/);
    const sampleRate = rateMatch ? parseInt(rateMatch[1], 10) : 24000;

    const pcmBuf = Buffer.from(inlineData.data, "base64");
    const wavBuf = mimeType.includes("wav") ? pcmBuf : pcmToWav(pcmBuf, sampleRate);

    fs.writeFileSync(outPath, wavBuf);
    await sleep(DELAY_MS);
    break;
  }
}

async function main() {
  const apiKeys = loadApiKeys();
  const outDir = path.join(process.cwd(), "public", "audio");
  fs.mkdirSync(outDir, { recursive: true });

  console.log(`🎙️ API Keys ${apiKeys.length}ක් සමඟ ප්‍රශ්න ${QUESTIONS.length} සඳහා Audio සෑදීම ආරම්භ විය...`);

  for (let i = 0; i < QUESTIONS.length; i++) {
    const q: Question = QUESTIONS[i];
    const qFile = path.join(outDir, `q-${q.id}.wav`);
    const expFile = path.join(outDir, `exp-${q.id}.wav`);

    const qText = `${q.question}. පළමු පිළිතුර: ${q.options[0]}. දෙවන පිළිතුර: ${q.options[1]}. තෙවන පිළිතුර: ${q.options[2]}. සිව්වන පිළිතුර: ${q.options[3]}.`;
    const expText = `නිවැරදි පිළිතුර වන්නේ ${q.options[q.correctIndex]}. ${q.simpleSummary}. මතක තබා ගැනීමේ කෙටි ක්‍රමය: ${q.memoryTrick}`;

    if (!fs.existsSync(qFile)) {
      await generateAudioFile(apiKeys, qText, qFile);
      if (fs.existsSync(qFile)) {
        console.log(`✅ [${i + 1}/${QUESTIONS.length}] q-${q.id}.wav සාදා අවසන්`);
      }
    }

    if (!fs.existsSync(expFile)) {
      await generateAudioFile(apiKeys, expText, expFile);
      if (fs.existsSync(expFile)) {
        console.log(`✅ [${i + 1}/${QUESTIONS.length}] exp-${q.id}.wav සාදා අවසන්`);
      }
    }
  }

  console.log("🎉 සියලුම ප්‍රශ්න 173 සඳහා Natural Sinhala Audio files සාදා අවසන්!");
}

main().catch((err) => {
  console.error("❌ Error:", err);
  process.exit(1);
});