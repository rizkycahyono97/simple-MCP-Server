import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const ask = process.argv[2];
if (!ask) {
  console.error('"Gunakan: node chatbot.mjs "pertanyaan Anda"');
  process.exit(1);
}

const client = new Client({
  name: 'catalog',
  version: '1.0.0'
});

const messages = [
  {
    role: 'system',
    content:
      'Jawab hanya berdasarkan hasil tool calling. Jika produk ditemukan, sebutkan nama, harga, dan stoknya dengan jelas.'
  },
  {
    role: 'user',
    content: ask
  }
];

await client.connect(
  new StdioClientTransport({
    command: process.execPath,
    args: ['server.mjs']
  })
);

try {
  const { tools } = await client.listTools();

  const formattedTools = tools.map(tool => ({
    type: 'function',
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.inputSchema
    }
  }));

  const toCall = await fetch(`http://127.0.0.1:3111/v1/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: 'katalog',
      temperature: 0,
      max_tokens: 128,
      chat_template_kwargs: { enable_thinking: false },
      tools: formattedTools,
      messages,
      tool_choice: 'auto'
    })
  });

  const getToCall = await toCall.json();
  const toolCallMessage = await getToCall.choices?.[0]?.message;
  const toolCall = toolCallMessage?.tool_calls?.[0];

  let toolName = toolCall?.function?.name;
  let rawArgs = toolCall?.function?.arguments;
  let toolCallId = toolCall?.id;

  if (!toolCall && typeof toolCallMessage?.content === 'string') {
    try {
      const cleaned = toolCallMessage.content
        .replace(/^```json\s*|\s*```$/g, '')
        .trim();
      const parsed = JSON.parse(cleaned);
      if (parsed?.name) {
        toolName = parsed.name;
        rawArgs = parsed.arguments ?? {};
      }
    } catch {}
  }

  if (!toolName) {
    console.log(toolCallMessage?.content ?? 'Tidak ada respons dari model.');
  } else {
    const args =
      typeof rawArgs === 'string' ? JSON.parse(rawArgs) : (rawArgs ?? {});

    const toolCallResult = await client.callTool({
      name: toolName,
      arguments: args
    });

    const content = toolCallResult.content?.[0]?.text ?? '[]';

    if (toolCallId) {
      messages.push(toolCallMessage);
      messages.push({
        role: 'tool',
        tool_call_id: toolCallId,
        content
      });
    } else {
      messages.push(toolCallMessage);
      messages.push({
        role: 'user',
        content: `Hasil pemanggilan tool ${toolName}: ${content}\nJawab pertanyaan awal pengguna hanya berdasarkan data tersebut.`
      });
    }

    const response = await fetch('http://127.0.0.1:3111/v1/chat/completions', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: 'katalog',
        temperature: 0,
        max_tokens: 256,
        chat_template_kwargs: { enable_thinking: false },
        messages
      })
    });

    const result = await response.json();
    console.log(result.choices?.[0]?.message?.content);
  }
} finally {
  await client.close();
}
