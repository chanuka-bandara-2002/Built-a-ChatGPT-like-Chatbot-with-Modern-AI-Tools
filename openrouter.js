async function callOpenRouter(apiKey, model, messages, image = null) {
  const content = [];
  if (image) {
    // Convert image to base64
    const base64 = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(',')[1]);
      reader.readAsDataURL(image);
    });
    content.push({ type: 'image_url', image_url: { url: `data:${image.type};base64,${base64}` } });
  }
  content.push({ type: 'text', text: messages[messages.length - 1].content });

  const apiMessages = [...messages.slice(0, -1), { role: 'user', content: content }];

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: model,
      messages: apiMessages,
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}