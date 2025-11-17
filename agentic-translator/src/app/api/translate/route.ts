import { NextResponse } from "next/server";

type TranslatePayload = {
  text?: string;
  source?: string;
  target?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as TranslatePayload;
    const { text, source = "auto", target = "en" } = body;

    if (!text || !text.trim()) {
      return NextResponse.json({ error: "Missing text" }, { status: 400 });
    }

    const params = new URLSearchParams({
      client: "gtx",
      sl: source,
      tl: target,
      dt: "t",
      q: text,
    });

    const response = await fetch(`https://translate.googleapis.com/translate_a/single?${params.toString()}`, {
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Translation provider rejected request");
    }

    const json = await response.json();
    const translatedChunks: string[] = (json[0] ?? []).map((item: [string]) => item[0]);
    const translatedText = translatedChunks.join("");
    const detectedSourceLanguage = json[2] ?? source;

    return NextResponse.json({
      translatedText,
      detectedSourceLanguage,
    });
  } catch (error) {
    console.error("Translation error", error);
    return NextResponse.json({ error: "Translation failed" }, { status: 500 });
  }
}
