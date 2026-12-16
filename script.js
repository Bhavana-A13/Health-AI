
/* =====================================
   HealthAI - Application Functionality
   ===================================== */

// Switch between the four app screens
function showScreen(screenId) {
    const screens = document.querySelectorAll(".app-screen");
    const navButtons = document.querySelectorAll(".nav-btn");

    screens.forEach(function (screen) {
        screen.classList.toggle("active", screen.id === screenId);
    });

    navButtons.forEach(function (button) {
        const isActive = button.dataset.screen === screenId;
        button.classList.toggle("active", isActive);

        if (isActive) {
            button.setAttribute("aria-current", "page");
        } else {
            button.removeAttribute("aria-current");
        }
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Positive thoughts for the home screen
const positiveThoughts = [
    "Small healthy choices can make a big difference.",
    "Your health deserves care and attention every day.",
    "A balanced diet is one step toward a healthier life.",
    "Learning about health helps you make informed choices.",
    "Take small steps today for a healthier tomorrow.",
    "Every small step you take today brings you closer to a healthier tomorrow. 🌱",
    "Believe in yourself. You are stronger than you think. 💪",
    "A positive mind creates a happier life. 😊",
    "Your health is your greatest wealth. Take care of it. 💚",
    "Progress is progress, no matter how small. ✨",
    "Be kind to yourself. You are doing better than you realize. 🌷",
    "Every new day is another opportunity to grow. ☀️",
    "Take a deep breath. You deserve a moment of peace. 🧘",
    "Choose happiness, practice gratitude, and keep moving forward. 💕",
    "Your journey is unique. Don't compare it with others. 🌈",
    "A little self-care can make a big difference. 💖",
    "Stay patient. Good things take time. 🌻"
];

function changePositiveThought() {
    const thoughtElement = document.getElementById("positiveThought");

    if (!thoughtElement) return;

    const currentThought = thoughtElement.textContent;
    const otherThoughts = positiveThoughts.filter(
        thought => thought !== currentThought
    );

    const nextThought =
        otherThoughts[Math.floor(Math.random() * otherThoughts.length)];

    thoughtElement.textContent = nextThought;
}

// Educational topic information
const healthTopics = {
    "healthy-diet": {
        title: "Healthy Diet",
        sections: [
            {
                heading: "What is a balanced diet?",
                text: "A balanced diet provides the body with a variety of nutrients from different food groups."
            },
            {
                heading: "Healthy choices",
                items: [
                    "Include a variety of fruits and vegetables.",
                    "Choose whole grains when possible.",
                    "Include protein-rich foods such as pulses, beans, eggs or other suitable options.",
                    "Drink enough safe water."
                ]
            }
        ]
    },

    "nutrients": {
        title: "Key Nutrients",
        sections: [
            {
                heading: "What are nutrients?",
                text: "Nutrients are substances in food that the body needs for energy, growth and normal functioning."
            },
            {
                heading: "Main nutrients",
                items: [
                    "Carbohydrates provide energy.",
                    "Proteins support growth and tissue repair.",
                    "Fats provide energy and help the body absorb certain vitamins.",
                    "Vitamins and minerals support many body functions.",
                    "Water is essential for normal body functions."
                ]
            }
        ]
    },

    "fruits-vegetables": {
        title: "Fruits and Vegetables",
        sections: [
            {
                heading: "Why are they important?",
                text: "Fruits and vegetables provide vitamins, minerals, fibre and other useful plant compounds."
            },
            {
                heading: "Healthy habits",
                items: [
                    "Eat a variety of different coloured fruits and vegetables.",
                    "Wash produce under clean running water before eating or preparing it.",
                    "Choose fresh, frozen or otherwise safely prepared options.",
                    "Include fruits and vegetables regularly in meals."
                ]
            }
        ]
    },

    "eating-habits": {
        title: "Healthy Eating Habits",
        sections: [
            {
                heading: "Everyday habits",
                items: [
                    "Eat a variety of foods.",
                    "Try to eat regular, balanced meals.",
                    "Pay attention to hunger and fullness.",
                    "Drink safe water throughout the day.",
                    "Limit foods high in salt, added sugar and unhealthy fats."
                ]
            }
        ]
    },

    "fitness": {
        title: "Fitness",
        sections: [
            { heading: "Start safely", text: "Choose manageable activity and gradually increase duration or intensity." },
            { heading: "Helpful habits", items: ["Include walking or another enjoyable activity.", "Allow time for recovery.", "Stop and seek advice if activity causes concerning symptoms."] }
        ]
    },
    "sleep": {
        title: "Sleep",
        sections: [
            { heading: "Build a sleep routine", text: "Regular sleep and wake times, a calm environment and a consistent bedtime routine can support rest." },
            { heading: "Sleep hygiene", items: ["Keep the bedroom comfortable and dark.", "Limit stimulating activity before bed.", "Discuss persistent sleep problems with a healthcare professional."] }
        ]
    },
    "mental-wellness": {
        title: "Mental Wellness",
        sections: [
            { heading: "Everyday support", text: "Stress affects people differently. Small routines, social connection and rest can support wellbeing." },
            { heading: "Helpful practices", items: ["Try slow breathing or mindfulness.", "Maintain regular movement and sleep.", "Seek professional support if distress persists or worsens."] }
        ]
    },
    "preventive-care": {
        title: "Preventive Care",
        sections: [
            { heading: "Routine prevention", text: "Recommended checkups and vaccines vary by age, history and local guidance." },
            { heading: "Everyday steps", items: ["Keep vaccinations up to date.", "Attend recommended routine screenings.", "Practice regular personal hygiene."] }
        ]
    },
    "food-safety": {
        title: "Food Safety",
        sections: [
            {
                heading: "How can you handle food safely?",
                items: [
                    "Wash your hands before preparing or eating food.",
                    "Keep raw foods separate from ready-to-eat foods.",
                    "Cook food thoroughly.",
                    "Store food at safe temperatures.",
                    "Use clean utensils and safe drinking water."
                ]
            },
            {
                heading: "Possible symptoms of foodborne illness",
                text: "Symptoms can include diarrhoea, vomiting, stomach pain and fever. Severe symptoms, blood in stools or signs of dehydration require prompt medical attention."
            }
        ]
    }
};

let selectedTopicId = null;

// Display a selected health topic
function openTopic(topicId) {
    const topic = healthTopics[topicId];

    if (!topic) return;

    selectedTopicId = topicId;

    const detailsPanel = document.getElementById("topicDetails");
    const titleElement = document.getElementById("topicTitle");
    const contentElement = document.getElementById("topicContent");

    titleElement.textContent = topic.title;
    contentElement.replaceChildren();

    topic.sections.forEach(function (section) {
        const sectionHeading = document.createElement("h4");
        sectionHeading.textContent = section.heading;
        contentElement.appendChild(sectionHeading);

        if (section.text) {
            const paragraph = document.createElement("p");
            paragraph.textContent = section.text;
            contentElement.appendChild(paragraph);
        }

        if (section.items) {
            const list = document.createElement("ul");

            section.items.forEach(function (item) {
                const listItem = document.createElement("li");
                listItem.textContent = item;
                list.appendChild(listItem);
            });

            contentElement.appendChild(list);
        }
    });

    detailsPanel.hidden = false;
    detailsPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function closeTopic() {
    const detailsPanel = document.getElementById("topicDetails");

    detailsPanel.hidden = true;
    selectedTopicId = null;
}

function askAboutTopic() {
    if (!selectedTopicId) return;

    const topic = healthTopics[selectedTopicId];

    showScreen("chat");

    const input = document.getElementById("questionInput");
    input.value = "Please explain " + topic.title + " in simple words.";
    input.focus();
}

// Add a message to the chat window safely
function addMessage(text, sender) {
    const messages = document.getElementById("messages");
    const row = document.createElement("div");

    row.className = sender === "user"
        ? "message user-message"
        : "message assistant-message";

    if (sender !== "user") {
        const avatar = document.createElement("div");
        avatar.className = "message-avatar";
        avatar.textContent = "💚";
        row.appendChild(avatar);
    }

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    const paragraph = document.createElement("p");
    paragraph.textContent = text;

    bubble.appendChild(paragraph);
    row.appendChild(bubble);
    messages.appendChild(row);

    messages.scrollTop = messages.scrollHeight;
}

// Local demo responses.
// This does not call an AI service or your Flask backend.
function getHealthResponse(question) {
    const q = question.toLowerCase();

    if (/\b(hello|hi|hey|good morning|good evening)\b/.test(q)) {
        return "Hello! 💚 I'm HealthAI. You can ask me about nutrition, healthy eating, nutrients, fruits and vegetables, or food safety.";
    }

    if (
        q.includes("balanced diet") ||
        q.includes("healthy diet") ||
        q.includes("healthy food")
    ) {
        return "A balanced diet includes a variety of foods that provide essential nutrients. Try to include vegetables, fruits, whole grains and protein-rich foods in your meals. Individual needs can vary.";
    }

    if (
        q.includes("nutrient") ||
        q.includes("vitamin") ||
        q.includes("protein") ||
        q.includes("carbohydrate")
    ) {
        return "Nutrients help your body function normally. Carbohydrates provide energy, proteins support growth and repair, fats provide energy, and vitamins and minerals support many body processes. Eating a variety of foods can help provide these nutrients.";
    }

    if (
        q.includes("fruit") ||
        q.includes("vegetable") ||
        q.includes("veggie")
    ) {
        return "Fruits and vegetables provide vitamins, minerals and fibre. Try to eat a variety of colours and wash produce under clean running water before eating or preparing it.";
    }

    if (
        q.includes("food safety") ||
        q.includes("food poisoning") ||
        q.includes("foodborne") ||
        q.includes("safe food")
    ) {
        return "To help prevent foodborne illness, wash your hands, keep raw and ready-to-eat foods separate, cook food thoroughly, and store it safely. If you have severe symptoms, blood in your stools or signs of dehydration, seek medical care promptly.";
    }

    if (
        q.includes("eating habit") ||
        q.includes("meal") ||
        q.includes("healthy habit")
    ) {
        return "Helpful eating habits include eating a variety of foods, enjoying balanced meals, drinking safe water and paying attention to hunger and fullness. Small, sustainable changes are often easier to maintain.";
    }

    if (
        q.includes("weight loss") ||
        q.includes("lose weight") ||
        q.includes("gain weight")
    ) {
        return "Nutrition needs differ from person to person. Balanced meals, regular physical activity and adequate sleep can support general wellbeing. For advice tailored to your needs, consult a qualified healthcare professional or registered dietitian.";
    }

    if (
        q.includes("fever") ||
        q.includes("pain") ||
        q.includes("medicine") ||
        q.includes("diagnose") ||
        q.includes("symptom")
    ) {
        return "I can provide general educational information, but I cannot diagnose symptoms or recommend personal treatment. If you are concerned about your symptoms, please consult a qualified healthcare professional. Seek urgent help for severe or rapidly worsening symptoms.";
    }

    if (
        q.includes("thank")
    ) {
        return "You're welcome! 💚 Keep learning and taking care of your wellbeing.";
    }

    return "I can currently provide basic educational information about healthy diets, key nutrients, fruits and vegetables, healthy eating habits, and food safety. Try asking a question about one of these topics. This demo uses predefined responses; AI-powered answers will require a backend connection.";
}

// let activeConversationId = null;
// let csrfToken = "";
const CHAT_STORAGE_KEY = "healthai_conversations";

let conversations = [];

try {
    conversations = JSON.parse(
        localStorage.getItem(CHAT_STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(conversations)) {
        conversations = [];
    }
} catch (error) {
    conversations = [];
}

let activeConversationId = null;
let csrfToken = "";

function saveConversations() {
    localStorage.setItem(
        CHAT_STORAGE_KEY,
        JSON.stringify(conversations)
    );
}

async function ensureCsrfToken() {
    if (csrfToken) return csrfToken;
    const response = await fetch(`${API_BASE}/api/csrf`, { credentials: "include" });
    if (response.ok) {
        const data = await response.json();
        csrfToken = data.csrf_token;
    }
    return csrfToken;
}

// Send a chat message through the secure Flask and Groq backend.
// async function sendMessage(question) {
//     const cleanedQuestion = question.trim();
//     if (!cleanedQuestion) return;

//     addMessage(cleanedQuestion, "user");

//     const sendButton = document.querySelector("#chatForm button[type='submit']");
//     sendButton.disabled = true;

//     const typingId = addTypingIndicator();

//     try {
//         await ensureCsrfToken();
//         const response = await fetch(`${API_BASE}/api/chat`, {
//             method: "POST",
//             credentials: "include",
//             headers: {
//                 "Content-Type": "application/json",
//                 "X-CSRF-Token": csrfToken
//             },
//             body: JSON.stringify({
//                 message: cleanedQuestion,
//                 conversation_id: activeConversationId
//             })
//         });
//         const data = await response.json();
//         removeTypingIndicator(typingId);

//         if (!response.ok) {
//             addMessage(data.error || "HealthAI could not respond. Please try again.", "assistant");
//             return;
//         }

//         activeConversationId = data.conversation_id;
//         addMessage(data.answer, "assistant");
//     } catch (error) {
//         removeTypingIndicator(typingId);
//         addMessage("Cannot connect to HealthAI right now. Please check your internet connection and try again.", "assistant");
//     } finally {
//         sendButton.disabled = false;
//     }
// }

async function sendMessage(question) {
    const cleanedQuestion = question.trim();
    if (!cleanedQuestion) return;

    // Create a new conversation if needed
    if (!activeConversationId) {
        activeConversationId =
            typeof crypto.randomUUID === "function"
                ? crypto.randomUUID()
                : Date.now().toString();

        conversations.unshift({
            id: activeConversationId,
            title: cleanedQuestion.slice(0, 60),
            messages: []
        });
    }

    const conversation = conversations.find(
        item => item.id === activeConversationId
    );

    if (!conversation) return;

    // Get previous messages for AI context
    const history = conversation.messages
        .slice(-10)
        .map(message => ({
            role: message.sender,
            content: message.content
        }));

    addMessage(cleanedQuestion, "user");

    conversation.messages.push({
        sender: "user",
        content: cleanedQuestion
    });

    saveConversations();

    const sendButton = document.querySelector(
        "#chatForm button[type='submit']"
    );

    if (sendButton) sendButton.disabled = true;

    const typingId = addTypingIndicator();

    try {
        await ensureCsrfToken();

        const response = await fetch(`${API_BASE}/api/chat`, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-CSRF-Token": csrfToken
            },
            body: JSON.stringify({
                message: cleanedQuestion,
                history: history
            })
        });

        const data = await response.json();
        removeTypingIndicator(typingId);

        if (!response.ok) {
            addMessage(
                data.error || "HealthAI could not respond. Please try again.",
                "assistant"
            );
            return;
        }

        addMessage(data.answer, "assistant");

        conversation.messages.push({
            sender: "assistant",
            content: data.answer
        });

        saveConversations();

    } catch (error) {
        removeTypingIndicator(typingId);

        addMessage(
            "Cannot connect to HealthAI right now. Please check your internet connection and try again.",
            "assistant"
        );
    } finally {
        if (sendButton) sendButton.disabled = false;
    }
}

function addTypingIndicator() {
    const messages = document.getElementById("messages");
    const row = document.createElement("div");
    row.className = "message assistant-message typing-message";
    row.innerHTML = '<div class="message-avatar">💚</div><div class="message-bubble"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></div>';
    messages.appendChild(row);
    messages.scrollTop = messages.scrollHeight;
    return row;
}

function removeTypingIndicator(row) {
    if (row && row.parentNode) row.parentNode.removeChild(row);
}

// Handle the chat form
document.getElementById("chatForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const input = document.getElementById("questionInput");
    const question = input.value.trim();

    if (!question) return;

    input.value = "";
    sendMessage(question);
});

// Fill the chat box from a suggested question
function useSuggestion(question) {
    showScreen("chat");

    const input = document.getElementById("questionInput");
    input.value = question;
    input.focus();
}

const wellnessTips = [
    "Take regular movement breaks and drink water throughout the day.",
    "Keep a consistent sleep schedule, even on weekends.",
    "Include fruits or vegetables in meals where possible.",
    "Pause for slow breathing when stress begins to build.",
    "Wash hands regularly and keep routine personal hygiene.",
    "Drink enough water throughout the day. 💧",
    "Include fresh fruits and vegetables in your meals. 🍎",
    "Try to maintain a regular sleep schedule. 😴",
    "Take short breaks when studying or working. 🌿",
    "Spend some time outdoors and enjoy natural sunlight. ☀️",
    "Walk regularly to keep your body active. 🚶",
    "Eat your meals mindfully and avoid rushing. 🍽️",
    "Wash your hands before eating and after using the restroom. 🧼",
    "Take a few minutes to relax and manage stress. 🧘",
    "Reduce excessive screen time before bedtime. 📱",
    "Include different food groups in your daily meals. 🥦",
    "Make time for activities that bring you happiness. 💚"
];


function changeDailyWellnessTip() {
    const element = document.getElementById("dailyWellnessTip");
    if (!element) return;
    const others = wellnessTips.filter(tip => tip !== element.textContent);
    element.textContent = others[Math.floor(Math.random() * others.length)];
}

async function explainHealthTerm() {
    const term = document.getElementById("healthTermInput").value.trim();
    const result = document.getElementById("healthTermResult");
    if (!term) {
        result.textContent = "Please enter a health term.";
        return;
    }
    result.textContent = "Explaining...";
    await ensureCsrfToken();
    try {
        const response = await fetch(`${API_BASE}/api/health/explain`, {
            method: "POST", credentials: "include",
            headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
            body: JSON.stringify({ term })
        });
        const data = await response.json();
        result.textContent = response.ok ? data.answer : (data.error || "Could not explain this term.");
    } catch (error) {
        result.textContent = "Cannot connect to HealthAI right now.";
    }
}

// async function loadProfileAndHistory() {
//     await ensureCsrfToken();
//     try {
//         const profileResponse = await fetch(`${API_BASE}/api/profile`, { credentials: "include" });
//         if (profileResponse.ok) {
//             const profile = await profileResponse.json();
//             document.getElementById("profileSummary").textContent = `${profile.user.email} · ${profile.user.provider}`;
//             document.getElementById("profileName").value = profile.user.name;
//         }

//         const historyResponse = await fetch(`${API_BASE}/api/conversations`, { credentials: "include" });
//         if (!historyResponse.ok) return;
//         const history = await historyResponse.json();
//         const container = document.getElementById("conversationHistory");
//         container.replaceChildren();
//         if (!history.conversations.length) {
//             container.innerHTML = "<p>No saved conversation history yet.</p>";
//             return;
//         }
//         history.conversations.forEach(conversation => {
//             const row = document.createElement("div");
//             row.className = "history-row";
//             row.innerHTML = `<button type="button" class="text-button"></button><button type="button" class="text-button">Delete</button>`;
//             row.firstElementChild.textContent = conversation.title;
//             row.firstElementChild.onclick = () => openConversation(conversation.id);
//             row.lastElementChild.onclick = () => deleteConversation(conversation.id);
//             container.appendChild(row);
//         });
//     } catch (error) {
//         console.error("Could not load profile or history", error);
//     }
// }

function loadProfileAndHistory() {
    const container = document.getElementById("conversationHistory");

    if (!container) return;

    container.replaceChildren();

    if (conversations.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "No saved conversation history yet.";
        container.appendChild(emptyMessage);
        return;
    }

    conversations.forEach(conversation => {
        const row = document.createElement("div");
        row.className = "history-row";

        const openButton = document.createElement("button");
        openButton.type = "button";
        openButton.className = "text-button";
        openButton.textContent = conversation.title;
        openButton.onclick = () => openConversation(conversation.id);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "text-button";
        deleteButton.textContent = "Delete";
        deleteButton.onclick = () => deleteConversation(conversation.id);

        row.appendChild(openButton);
        row.appendChild(deleteButton);

        container.appendChild(row);
    });
}

// async function updateProfile() {
//     const name = document.getElementById("profileName").value.trim();
//     await ensureCsrfToken();
//     const response = await fetch(`${API_BASE}/api/profile`, {
//         method: "PUT", credentials: "include",
//         headers: { "Content-Type": "application/json", "X-CSRF-Token": csrfToken },
//         body: JSON.stringify({ name })
//     });
//     const data = await response.json();
//     alert(data.message || data.error || "Profile updated.");
//     if (response.ok) loadProfileAndHistory();
// }
function updateProfile() {
    alert("Profile editing is unavailable in Guest Mode.");
}

// function newConversation() {
//     activeConversationId = null;
//     const messages = document.getElementById("messages");
//     messages.innerHTML = '<div class="message assistant-message"><div class="message-avatar">💚</div><div class="message-bubble"><strong>Hello! I\'m HealthAI.</strong><p>What would you like to learn about your health today?</p></div></div>';
//     showScreen("chat");
// }

function newConversation() {
    activeConversationId = null;

    const messages = document.getElementById("messages");

    messages.innerHTML = `
        <div class="message assistant-message">
            <div class="message-avatar">💚</div>
            <div class="message-bubble">
                <strong>Hello! I'm HealthAI.</strong>
                <p>What would you like to learn about your health today?</p>
            </div>
        </div>
    `;

    showScreen("chat");
}

// 

function saveActiveConversation() {
    if (!activeConversationId) {
        alert("Send a message first to create a conversation.");
        return;
    }

    saveConversations();

    alert("Your conversation is automatically saved in this browser! 💚");

    loadProfileAndHistory();
}


// async function openConversation(conversationId) {
//     const response = await fetch(`${API_BASE}/api/conversations/${conversationId}`, { credentials: "include" });
//     if (!response.ok) return;
//     const data = await response.json();
//     activeConversationId = conversationId;
//     const messages = document.getElementById("messages");
//     messages.replaceChildren();
//     data.messages.forEach(message => addMessage(message.content, message.sender));
//     showScreen("chat");
// }

function openConversation(conversationId) {
    const conversation = conversations.find(
        item => item.id === conversationId
    );

    if (!conversation) return;

    activeConversationId = conversationId;

    const messages = document.getElementById("messages");
    messages.replaceChildren();

    conversation.messages.forEach(message => {
        addMessage(message.content, message.sender);
    });

    showScreen("chat");
}

// async function deleteConversation(conversationId) {
//     if (!confirm("Delete this conversation?")) return;
//     await ensureCsrfToken();
//     const response = await fetch(`${API_BASE}/api/conversations/${conversationId}`, {
//         method: "DELETE", credentials: "include",
//         headers: { "X-CSRF-Token": csrfToken }
//     });
//     if (response.ok) loadProfileAndHistory();
// }


function deleteConversation(conversationId) {
    if (!confirm("Delete this conversation?")) return;

    conversations = conversations.filter(
        item => item.id !== conversationId
    );

    saveConversations();

    if (activeConversationId === conversationId) {
        activeConversationId = null;
        newConversation();
    }

    loadProfileAndHistory();
}

// Start the application on the Home screen
document.addEventListener("DOMContentLoaded", function () {
    showScreen("home");

    const thoughtElement = document.getElementById("positiveThought");

    if (thoughtElement) {
        thoughtElement.addEventListener("click", changePositiveThought);
        thoughtElement.title = "Tap for another positive thought";
    }
});


// ==================================
// HEALTHAI SIGNUP AND LOGIN SYSTEM
// ==================================

// Use the Flask origin when serving as a normal app; use the backend while live-previewing.

const isLocalPreview =
    ["localhost", "127.0.0.1"].includes(window.location.hostname) &&
    window.location.port !== "5000";

const API_BASE = isLocalPreview
    ? "http://127.0.0.1:5000"
    : "";


// Show one onboarding screen at a time.

function startHealthAI() {

    // Hide the Get Started page
    const authFlow = document.getElementById("authFlow");

    if (authFlow) {
        authFlow.style.display = "none";
    }

    // Remove welcome page styling
    document.body.classList.remove("welcome-mode");
    document.body.classList.remove("auth-mode");

    // Display the existing application
    const appShell = document.getElementById("appShell");

    if (appShell) {
        appShell.hidden = false;
        appShell.style.display = "block";
    }

    // Open the Home screen
    showScreen("home");
}


function continueWithGoogle() {
  window.location.assign(`${API_BASE}/api/auth/google`);
}

function showAuthScreen(screenId) {
  document.querySelectorAll(".auth-screen").forEach(screen => {
    screen.hidden = true;
  });

  const selectedScreen = document.getElementById(screenId);

  if (selectedScreen) {
    selectedScreen.hidden = false;
  }
}

// Show the existing HealthAI application.
function showHealthAI() {
  document.body.classList.remove("auth-mode");
  const appShell = document.getElementById("appShell");
  if (appShell) appShell.hidden = false;
  ensureCsrfToken().then(loadProfileAndHistory);
}

// Check whether the user already has an active session.
async function checkAuthSession() {
  document.body.classList.add("auth-mode");

  try {
    const response = await fetch(`${API_BASE}/api/auth/me`, {
      method: "GET",
      credentials: "include"
    });

    const data = await response.json();

    if (response.ok && data.logged_in) {
      showHealthAI();
    } else {
      showAuthScreen("welcomeScreen");
    }
  } catch (error) {
    console.error("Could not connect to HealthAI backend:", error);
    showAuthScreen("welcomeScreen");
  }
}
// LOGOUT
async function logoutUser() {
  try {
    await ensureCsrfToken();
    const response = await fetch(`${API_BASE}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
      headers: { "X-CSRF-Token": csrfToken }
    });

    if (!response.ok) {
      alert("Logout failed. Please try again.");
      return;
    }

    csrfToken = "";
    document.getElementById("signupForm").reset();
    document.getElementById("signupError").textContent = "";

    document.body.classList.add("auth-mode");
    showAuthScreen("welcomeScreen");

  } catch (error) {
    alert("Could not connect to the server.");
    console.error(error);
  }
}

// Start by checking the saved authentication session.
// checkAuthSession();
