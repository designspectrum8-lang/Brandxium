// Nico AI Chatbot - Creative Assistant & Sales Representative
document.addEventListener('DOMContentLoaded', () => {
    // 1. CHAT CONTAINER & WIDGET INJECTION
    const chatWidget = document.getElementById('nicoWindow');
    const chatTrigger = document.getElementById('nicoTrigger');
    const chatTooltip = document.getElementById('nicoTooltip');
    const chatClose = document.getElementById('nicoClose');
    const tooltipClose = document.querySelector('.nico-tooltip-close');
    
    const chatMessages = document.getElementById('nicoMessages');
    const chatInput = document.getElementById('nicoInput');
    const chatSend = document.getElementById('nicoSend');
    const quickRepliesContainer = document.getElementById('nicoQuickReplies');

    if (!chatWidget || !chatTrigger || !chatMessages || !chatInput || !chatSend) return;

    // Show greeting tooltip after a 3 second delay
    setTimeout(() => {
        if (!chatWidget.classList.contains('active') && chatTooltip) {
            chatTooltip.classList.add('active');
        }
    }, 3000);

    // Toggle chat window
    const openChat = () => {
        chatWidget.classList.add('active');
        if (chatTooltip) chatTooltip.classList.remove('active');
        
        // Toggle trigger button icons
        const iconOpen = chatTrigger.querySelector('.trigger-icon-open');
        const iconClose = chatTrigger.querySelector('.trigger-icon-close');
        if (iconOpen && iconClose) {
            iconOpen.style.display = 'none';
            iconClose.style.display = 'block';
        }
        
        // Initial welcome message if empty
        if (chatMessages.children.length === 0) {
            showNicoMessage("Hey there! Nico here, your AI Creative Assistant. 👋 We help brands replace expensive shoots with high-converting AI visuals. What kind of project are you working on today?");
        }
    };

    const closeChat = () => {
        chatWidget.classList.remove('active');
        
        // Toggle trigger button icons back
        const iconOpen = chatTrigger.querySelector('.trigger-icon-open');
        const iconClose = chatTrigger.querySelector('.trigger-icon-close');
        if (iconOpen && iconClose) {
            iconOpen.style.display = 'block';
            iconClose.style.display = 'none';
        }
    };

    chatTrigger.addEventListener('click', () => {
        if (chatWidget.classList.contains('active')) {
            closeChat();
        } else {
            openChat();
        }
    });
    chatClose.addEventListener('click', closeChat);
    if (tooltipClose) {
        tooltipClose.addEventListener('click', (e) => {
            e.stopPropagation();
            if (chatTooltip) chatTooltip.classList.remove('active');
        });
    }

    // 2. CONVERSATIONAL KNOWLEDGE BASE & NLP PARSER
    const nicoKB = {
        greetings: {
            keywords: ['hi', 'hello', 'hey', 'yo', 'greetings', 'sup', 'morning', 'afternoon', 'start', 'nico'],
            replies: [
                "Hey there! Nico here, your AI Creative Assistant. 👋 We help brands replace expensive shoots with high-converting AI visuals. What kind of project are you working on today?"
            ]
        },
        services: {
            keywords: ['service', 'offer', 'do you do', 'what can you', 'capabilities', 'ugc', 'video', 'photo', 'shot', 'unboxing', 'lifestyle', 'portrait', 'product', 'photos', 'videos'],
            replies: [
                "We create hyper-realistic AI Product Shots, UGC Ads, Testimonial Videos, Unboxing, and Lifestyle assets. No expensive models or studios needed! 🚀 Shall I show you our services list?",
                "From AI UGC Video Ads to pixel-perfect Product Shots and Lifestyle Renders, we replace traditional shoots entirely. What kind of content does your brand need most right now?",
                "We cover it all: Product Shots, Testimonials, Action & Unboxing Videos, Portraits, and Lifestyle Shots. Our creative team handles post-production for flawless quality. What's your product?"
            ],
            anchor: '#services'
        },
        pricing: {
            keywords: ['pricing', 'price', 'cost', 'how much', 'rate', 'package', 'starter', 'essential', 'growth', 'scale', 'dollar', 'budget', 'money', 'expensive', 'high price', 'too much', 'cheaper'],
            replies: [
                "Our packages start from $550/mo depending on your content volume. Every package delivers massive ROI and saves about 90% of traditional production costs! Shall I guide you to our packages table?",
                "We have flexible credits starting at $550 for our Starter tier, going up to high-volume Scale plans. Every package delivers massive ROI and asset variations. Would you like to check out our pricing table?"
            ],
            anchor: '#pricing'
        },
        workflow: {
            keywords: ['how it works', 'workflow', 'process', 'how do you', 'pipeline', 'steps', 'how fast', 'timeline', 'delivery', 'days', 'speed'],
            replies: [
                "It's super simple! 1️⃣ Strategy & Briefing, 2️⃣ AI Generation of hundreds of variations, 3️⃣ Professional human post-production polish, and 4️⃣ Delivery in days, not weeks! Ready to start your first campaign?"
            ],
            anchor: '#process'
        },
        book: {
            keywords: ['book', 'call', 'demo', 'contact', 'whatsapp', 'email', 'meeting', 'quote', 'talk to human', 'strategy', 'schedule', 'book a call', 'hire', 'phone'],
            replies: [
                "Awesome choice! You can book a live demo and custom briefing session directly via our contact form below. I can scroll you down to our scheduler now—sound good?"
            ],
            anchor: '#contact'
        },
        portfolio: {
            keywords: ['portfolio', 'work', 'showcase', 'video gallery', 'example', 'see', 'sample', 'gallery'],
            replies: [
                "I'd love to! Check out our interactive Video Gallery and AI service previews right on this page to see what our pipelines generate. Want me to take you there?"
            ],
            anchor: '#video-carousel'
        },
        value: {
            keywords: ['value', 'why ai', 'benefit', 'advantage', 'traditional', 'studios', 'models', 'location', 'permits', 'timelines'],
            replies: [
                "Traditional shoots take weeks and cost a fortune. We replace studio rentals, location scouting, and high model fees with hyper-realistic AI production—scaling your creatives in 48 hours! Want me to help you get started?"
            ]
        },
        recommend: {
            keywords: ['choose', 'select', 'what should i', 'recommend', 'best option', 'unsure', 'help'],
            replies: [
                "Most fast-growing e-commerce brands start with our **Essential** ($1,045) or **Growth** ($1,980) packages because they deliver the best content volume for social ads. What is your brand's main marketing channel?"
            ],
            anchor: '#pricing'
        }
    };

    const nicoUnknown = [
        "Great question! Our production team can give you the absolute best answer. Would you like me to connect you or guide you to book a discovery call?",
        "Nice question! I want to make sure you get the most accurate details. Let me connect you with our strategy team—shall we set up a quick 10-minute briefing call?",
        "I can definitely help with that! Let's find the absolute best solution for your brand. Would you like me to guide you to book a discovery call with our production experts?"
    ];

    // Quick replies pills array
    const defaultQuickReplies = [
        { text: "What services do you offer?", category: "services" },
        { text: "Tell me about pricing", category: "pricing" },
        { text: "How does it work?", category: "workflow" },
        { text: "Book a demo call", category: "book" }
    ];

    // 3. UI GENERATION FUNCTIONS

    // Show dynamic user message
    const showUserMessage = (text) => {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('nico-message', 'nico-message-user');
        msgDiv.innerHTML = `<p class="nico-msg-text">${escapeHTML(text)}</p>`;
        chatMessages.appendChild(msgDiv);
        scrollToBottom();
    };

    // Show Nico typing indicator
    const showTypingIndicator = () => {
        const typingDiv = document.createElement('div');
        typingDiv.classList.add('nico-message', 'nico-message-nico', 'nico-typing');
        typingDiv.id = 'nicoTypingIndicator';
        typingDiv.innerHTML = `
            <span class="nico-msg-author">Nico</span>
            <div class="nico-typing-dots">
                <span></span><span></span><span></span>
            </div>
        `;
        chatMessages.appendChild(typingDiv);
        scrollToBottom();
    };

    // Remove Nico typing indicator
    const removeTypingIndicator = () => {
        const typingDiv = document.getElementById('nicoTypingIndicator');
        if (typingDiv) {
            typingDiv.remove();
        }
    };

    // Show Nico text message
    const showNicoMessage = (text, anchorLink = null) => {
        const msgDiv = document.createElement('div');
        msgDiv.classList.add('nico-message', 'nico-message-nico');
        
        let messageHTML = `
            <span class="nico-msg-author">Nico</span>
            <p class="nico-msg-text">${text}</p>
        `;

        if (anchorLink) {
            let buttonText = "View Section";
            if (anchorLink === '#pricing') buttonText = "View Pricing Packages 🏷️";
            if (anchorLink === '#services') buttonText = "Explore Services ⚡";
            if (anchorLink === '#contact') buttonText = "Book Free Demo 📞";
            if (anchorLink === '#video-carousel') buttonText = "Watch Video Gallery 🎬";
            if (anchorLink === '#process') buttonText = "See Our Workflow ⚙️";

            messageHTML += `
                <button class="nico-action-btn" data-target="${anchorLink}">${buttonText}</button>
            `;
        }

        msgDiv.innerHTML = messageHTML;
        chatMessages.appendChild(msgDiv);

        // Bind scroll click handlers inside the chat bubble
        const actionBtn = msgDiv.querySelector('.nico-action-btn');
        if (actionBtn) {
            actionBtn.addEventListener('click', (e) => {
                const targetId = e.currentTarget.getAttribute('data-target');
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    closeChat();
                    targetSection.scrollIntoView({ behavior: 'smooth' });
                }
            });
            // Update custom cursor targets
            if (typeof bindCursorTargets === 'function') {
                bindCursorTargets();
            }
        }

        scrollToBottom();
    };

    // Populate quick replies pills
    const populateQuickReplies = (replies) => {
        quickRepliesContainer.innerHTML = '';
        replies.forEach(reply => {
            const pill = document.createElement('button');
            pill.classList.add('nico-quick-reply-pill');
            pill.innerText = reply.text;
            pill.addEventListener('click', () => {
                handleUserSubmission(reply.text);
            });
            quickRepliesContainer.appendChild(pill);
        });

        // Update custom cursor targets
        if (typeof bindCursorTargets === 'function') {
            bindCursorTargets();
        }
    };

    const scrollToBottom = () => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    const escapeHTML = (text) => {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    };

    // 4. PARSING & CONVERSATIONAL TRIGGERS
    const handleUserSubmission = (text) => {
        if (!text.trim()) return;
        
        // Show user input bubble
        showUserMessage(text);
        
        // Clear input box
        chatInput.value = '';

        // Show typing delay
        showTypingIndicator();

        setTimeout(() => {
            removeTypingIndicator();
            processNicoResponse(text);
        }, 1000 + Math.random() * 500); // 1.0s to 1.5s natural variance
    };

    const processNicoResponse = (input) => {
        const cleanInput = input.toLowerCase().trim();
        let matchedCategory = null;

        // Perform keyword matching
        for (const [category, data] of Object.entries(nicoKB)) {
            if (data.keywords) {
                const hasMatch = data.keywords.some(keyword => cleanInput.includes(keyword));
                if (hasMatch) {
                    matchedCategory = category;
                    break;
                }
            }
        }

        let replyText = "";
        let anchor = null;

        if (matchedCategory) {
            const categoryData = nicoKB[matchedCategory];
            const randomIndex = Math.floor(Math.random() * categoryData.replies.length);
            replyText = categoryData.replies[randomIndex];
            anchor = categoryData.anchor || null;
        } else {
            // General Fallback Query Matcher
            const randomIndex = Math.floor(Math.random() * nicoUnknown.length);
            replyText = nicoUnknown[randomIndex];
            anchor = '#contact'; // fallback to call conversion
        }

        // Apply ending behavior constraints
        const endingQuestions = [
            "Want me to help you get started?",
            "Shall I show you our packages?",
            "Ready to create your first AI campaign?"
        ];
        const randomEnding = endingQuestions[Math.floor(Math.random() * endingQuestions.length)];
        replyText += `\n\n**${randomEnding}**`;

        // Format basic markdown styling for bold stars
        replyText = replyText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        showNicoMessage(replyText, anchor);
        populateQuickReplies(defaultQuickReplies);
    };

    // 5. INPUT TRIGGERS
    chatSend.addEventListener('click', () => {
        handleUserSubmission(chatInput.value);
    });

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleUserSubmission(chatInput.value);
        }
    });

    // Populate initial pills
    populateQuickReplies(defaultQuickReplies);
});
