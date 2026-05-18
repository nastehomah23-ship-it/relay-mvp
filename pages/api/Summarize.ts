import { supabase } from "../../lib/supabase";

export async function POST(req: Request) {
  const { postId, transcript } = await req.json();

  const gptRes = await fetch("[api.openai.com](https://api.openai.com/v1/chat/completions)", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENAI_KEY!}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4-turbo",
      messages: [
        {
          role: "system",
          content:
            "Sammanfatta instruktionerna till enkla steg-för-steg för svenska tekniker. Fokusera på säkerhet.",
        },
        { role: "user", content: transcript },
      ],
    }),
  });

  const data = await gptRes.json();
  const summary = data.choices[0].message.content;

  await supabase
    .from("posts")
    .update({ summary, status: "pending_review" })
    .eq("id", postId);

  return Response.json({ ok: true });
}
