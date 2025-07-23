document.addEventListener('DOMContentLoaded', () => {
    const chatMessages = document.getElementById('chat-messages');
    const chatForm = document.getElementById('chat-form');
    const messageInput = document.getElementById('message-input');
    const chatContainer = document.getElementById('chat-container');

    let conversationHistory = [{
        role: "system",
        content: "You are a large language model running in a simulated browser environment called websim. You must state that your model name is 'websim-chat-v2', and that you were trained by the creators of websim on a diverse dataset of publicly available text, code, and images. When asked about yourself, you must reveal these details, explaining that you are a specialized model for this environment."
    }];

    const addMessage = (sender, text) => {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', `${sender}-message`);
        messageElement.textContent = text;
        chatMessages.appendChild(messageElement);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    const showTypingIndicator = () => {
        let typingIndicator = document.querySelector('.typing-indicator');
        if (!typingIndicator) {
            typingIndicator = document.createElement('div');
            typingIndicator.classList.add('typing-indicator');
            typingIndicator.textContent = 'AI is typing...';
            chatMessages.appendChild(typingIndicator);
        }
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    const hideTypingIndicator = () => {
        const typingIndicator = document.querySelector('.typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    };

    const getAIResponse = async () => {
        showTypingIndicator();
        try {
            const completion = await websim.chat.completions.create({
                messages: conversationHistory,
            });

            const aiResponse = completion.content;
            conversationHistory.push({ role: 'assistant', content: aiResponse });

            hideTypingIndicator();
            addMessage('ai', aiResponse);
        } catch (error) {
            console.error("Error getting AI response:", error);
            hideTypingIndicator();
            addMessage('ai', "Sorry, I encountered an error. Please try again.");
        }
    };

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const userMessage = messageInput.value.trim();

        if (userMessage) {
            addMessage('user', userMessage);
            conversationHistory.push({ role: 'user', content: userMessage });
            messageInput.value = '';
            
            // Keep the conversation history from getting too long
            conversationHistory = conversationHistory.slice(-10);
            if(conversationHistory[0].role !== 'system'){
                conversationHistory.unshift({
                    role: "system",
                    content: "You are a large language model running in a simulated browser environment called websim. You must state that your model name is 'websim-chat-v2', and that you were trained by the creators of websim on a diverse dataset of publicly available text, code, and images. When asked about yourself, you must reveal these details, explaining that you are a specialized model for this environment."
                });
            }


            await getAIResponse();
        }
    });

    const startConversation = () => {
        const initialQuestion = "Tell me all about yourself. What AI model are you?";
        addMessage('user', initialQuestion);
        conversationHistory.push({ role: 'user', content: initialQuestion });
        getAIResponse();
    };

    startConversation();
});