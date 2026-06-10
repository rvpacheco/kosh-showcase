// image-generation.js
// Real code from the Kosh repo: on the fifth assistant response, that
// response IS the DALL-E prompt. The model that understood the conversation
// writes the prompt. API key anonymized.

/* ---------- 7. Quinta respuesta => DALL-E ---------- */
if (newCount === 5) {
  /* aviso de carga */
  setMessages((m) => [
    ...m,
    { content: "Cargando tu anillo ideal", role: "assistant" },
  ]);
  setLoadingImage(true);

  /* generación de imagen */
  const dalleRes = await axios.post(
    "https://api.openai.com/v1/images/generations",
    { model: "dall-e-3", prompt: assistantContent },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.TU_API_KEY}`,
      },
    }
  );

  setLoadingImage(false);
  const imageUrl = dalleRes.data.data[0].url;

  /* guardar selección + mostrar imagen en el chat */
  setSelectedOptions((prev) => ({ ...prev, imagen: imageUrl }));
  setMessages((m) => [...m, { content: imageUrl, role: "image" }]);
}

// Why five? Four guided steps plus a greeting. The flow is hardcoded to
// that shape and adding a step means touching everything.
