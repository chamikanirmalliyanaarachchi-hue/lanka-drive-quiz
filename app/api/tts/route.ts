import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function splitSinhalaSentences(text: string, maxLen = 280): string[] {
  const parts = text
    .split(/(?<=[.?!।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = "";

  for (const part of parts) {
    if (!current) {
      current = part;
    } else if (current.length + 1 + part.length <= maxLen) {
      current += " " + part;
    } else {
      chunks.push(current);
      current = part;
    }
  }
  if (current) chunks.push(current);
  return chunks.length > 0 ? chunks : [text];
}

function synthesizeSinhalaChunk(voiceName: string, text: string): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    try {
      process.env.WS_NO_BUFFER_UTIL = "1";
      process.env.WS_NO_UTF_8_VALIDATE = "1";

      const { MsEdgeTTS, OUTPUT_FORMAT } = require("msedge-tts");
      const tts: any = new MsEdgeTTS();

      // msedge-tts default xml:lang='en-US' වෙනුවට 'si-LK' කිරීම
      if (typeof tts._buildSSML === "function") {
        const origBuild = tts._buildSSML.bind(tts);
        tts._buildSSML = (...args: any[]) =>
          origBuild(...args).replace(/xml:lang=['"]en-US['"]/gi, "xml:lang='si-LK'");
      }
      if (typeof tts.buildSSML === "function") {
        const origBuild = tts.buildSSML.bind(tts);
        tts.buildSSML = (...args: any[]) =>
          origBuild(...args).replace(/xml:lang=['"]en-US['"]/gi, "xml:lang='si-LK'");
      }

      await tts.setMetadata(
        voiceName,
        OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3
      );

      if (tts._ws && typeof tts._ws.send === "function") {
        const origSend = tts._ws.send.bind(tts._ws);
        tts._ws.send = (data: any, ...rest: any[]) => {
          if (typeof data === "string" && data.includes("Path:ssml")) {
            data = data.replace(/xml:lang=['"]en-US['"]/gi, "xml:lang='si-LK'");
          }
          return origSend(data, ...rest);
        };
      }

      const { audioStream } = tts.toStream(escapeXml(text));
      const chunks: Buffer[] = [];

      audioStream.on("data", (chunk: Buffer | Uint8Array) => {
        chunks.push(Buffer.from(chunk));
      });

      audioStream.on("end", () => {
        try {
          tts.close?.();
        } catch {}
        if (chunks.length === 0) {
          reject(new Error("Empty audio stream received"));
        } else {
          resolve(Buffer.concat(chunks));
        }
      });

      audioStream.on("error", (err: Error) => {
        try {
          tts.close?.();
        } catch {}
        reject(err);
      });
    } catch (err) {
      reject(err);
    }
  });
}

export async function GET(req: NextRequest) {
  const text = req.nextUrl.searchParams.get("text");
  const voiceParam = req.nextUrl.searchParams.get("voice");
  const voiceName =
    voiceParam === "male" ? "si-LK-SameeraNeural" : "si-LK-ThiliniNeural";

  if (!text || !text.trim()) {
    return NextResponse.json({ error: "Text is required" }, { status: 400 });
  }

  try {
    const sentenceChunks = splitSinhalaSentences(text.trim(), 280);
    const audioBuffers: Buffer[] = [];

    for (const chunk of sentenceChunks) {
      const buf = await synthesizeSinhalaChunk(voiceName, chunk);
      audioBuffers.push(buf);
    }

    const finalBuffer = Buffer.concat(audioBuffers);

    return new NextResponse(new Uint8Array(finalBuffer), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (error) {
    console.error("Sinhala Neural TTS Error:", error);
    return NextResponse.json(
      {
        error: "Failed to generate Sinhala audio",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}