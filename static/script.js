const chatBox = document.getElementById("chatBox");
const msgInput = document.getElementById("msg");
const sendBtn = document.getElementById("send");
const clearBtn = document.getElementById("clear");

function appendMessage(sender, text, animated = false) {
  const div = document.createElement("div");
  div.className =
    sender === "user"
      ? "self-end bg-indigo-600 text-white p-3 rounded-2xl max-w-[70%] ml-auto shadow-md whitespace-pre-line"
      : "self-start bg-gray-200 text-gray-900 p-3 rounded-2xl max-w-[70%] shadow-sm whitespace-pre-line";

  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;

  if (animated && sender === "bot") {
    let i = 0;
    const interval = setInterval(() => {
      div.textContent = text.slice(0, i);
      i++;
      chatBox.scrollTop = chatBox.scrollHeight;
      if (i > text.length) clearInterval(interval);
    }, 15); // typing speed (ms per character)
  } else {
    div.textContent = text;
  }
}

async function sendMessage() {
  const text = msgInput.value.trim();
  if (!text) return;

  appendMessage("user", text);
  msgInput.value = "";
  msgInput.focus();
  appendMessage("bot", "⏳ Thinking...");

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text }),
    });

    const data = await response.json();
    chatBox.lastChild.remove();
    appendMessage("bot", data.bot_reply, true);
  } catch (err) {
    chatBox.lastChild.remove();
    appendMessage("bot", `⚠️ Error: ${err.message}`);
  }
}

async function clearChat() {
  await fetch("/clear", { method: "POST" });
  chatBox.innerHTML = "";
  appendMessage("bot", "🧹 Chat history cleared. Start a new conversation!");
}

sendBtn.onclick = sendMessage;
clearBtn.onclick = clearChat;
msgInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});
