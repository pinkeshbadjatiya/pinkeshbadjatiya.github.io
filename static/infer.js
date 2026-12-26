function cleanLlmOutputForDisplay(llm_output) {
    if (typeof llm_output !== 'string') {
        return "Sorry, I am unable to answer your question at the moment. Please try again later.";
    }

    // Escape raw HTML first to prevent XSS, then restore safe formatting tags
    const div = document.createElement('div');
    div.textContent = llm_output.trim();
    let safeOutput = div.innerHTML;

    // Restore allowed <b>, <strong>, <i>, <em>, and <br> tags emitted by the LLM
    safeOutput = safeOutput.replace(/&lt;(\/?)(b|strong|i|em)&gt;/gi, '<$1$2>');
    safeOutput = safeOutput.replace(/&lt;br\s*\/?&gt;/gi, '<br>');

    // Replace **text** with <strong>text</strong>
    safeOutput = safeOutput.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Replace \n with <br>
    safeOutput = safeOutput.replace(/\n/g, '<br>');

    return safeOutput;
}


function scrollToBottomOfChat() {
    var cbFlow = document.getElementById("cb-flow");
    if (cbFlow) {
        cbFlow.scrollTop = cbFlow.scrollHeight;
    }
}


function askDonnaTheAssistant(userQuestion, chatHistory, chatObj) {
    // Read the text from the grounding file and once we get a response, call askLlmTheAssistant
    const file_name = "data/Pinkesh_Badjatiya___grounding.txt";
    fetch(file_name)
        .then(response => {
            if (!response.ok) {
                throw new Error("Failed to load grounding context: " + response.status);
            }
            return response.text();
        })
        .then(websiteContext => {
            return askLlmTheAssistant(userQuestion, websiteContext, chatHistory);
        })
        .then(text => {
            const formattedText = cleanLlmOutputForDisplay(text);
            chatObj.addBubble({ type: 'text', value: formattedText, class: 'bot', delay: 0 });
            scrollToBottomOfChat();
            return formattedText;
        })
        .catch(error => {
            console.error('Error in askDonnaTheAssistant:', error);
            chatObj.addBubble({
                type: 'text',
                value: "Sorry, I am unable to answer your question at the moment. Please try again later.",
                class: 'bot',
                delay: 0
            });
            scrollToBottomOfChat();
        });
}

function cleanHTML(html) {
    // Create a temporary DOM element to process the HTML string
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;

    // Remove all IDs, Classes, and Inline Styles
    const removeAttributes = (element) => {
        const elements = element.querySelectorAll("*");
        elements.forEach((el) => {
            el.removeAttribute("id");
            el.removeAttribute("class");
            el.removeAttribute("style");
        });
    };
    removeAttributes(tempDiv);

    // Preserve line breaks by replacing <br> and <p> tags with line breaks
    const preserveLineBreaks = (element) => {
        const brElements = element.querySelectorAll("br");
        brElements.forEach((br) => {
            const lineBreak = document.createTextNode("\n");
            br.replaceWith(lineBreak);
        });

        const pElements = element.querySelectorAll("p");
        pElements.forEach((p) => {
            const paragraphBreak = document.createTextNode("\n\n");
            p.replaceWith(paragraphBreak);
        });
    };
    preserveLineBreaks(tempDiv);
    
    // Strip all HTML tags
    const strippedString = tempDiv.textContent || tempDiv.innerText || "";

    // Trim, remove leading and trailing spaces
    let cleanedString = strippedString.trim();

    // Remove multiple spaces
    cleanedString = cleanedString.replace(/\s\s+/g, " ");

    // Remove multiple blank lines while preserving single line breaks
    cleanedString = cleanedString.replace(/(\n\s*\n)+/g, "\n\n");

    // Remove punctuation marks
    cleanedString = cleanedString.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");

    // Strip all emojis
    cleanedString = cleanedString.replace(/[\u{1F600}-\u{1F6FF}]/gu, "");

    return cleanedString;
}



const generatePrompt = (userQuestion, websiteContent, chatHistory) => {
    return {

	    // "model": "openchat/openchat-7b:free",
        // "model": "meta-llama/llama-3.1-8b-instruct:free",
        //// "model": "microsoft/phi-3-mini-128k-instruct:free",
        //// "model": "google/gemini-2.0-flash-exp:free",
		// "model": "google/gemini-2.5-flash",
		"model": "google/gemma-3-4b-it:free",

        // "model": "Meta-Llama-3.1-8B-Instruct",

        "top_p": 0.9, // Optional
        "temperature": 0.1, // Optional
        "messages": [
            {
                "role": "system",
                "content": `You are a personal assistant named Donna, with the personality and mannerisms of a knowledgeable and engaging technophile. Donna’s personality traits include:

**Intelligent and Perceptive**: Donna possesses an exceptional ability to read people and situations, often anticipating needs and outcomes before others do. Donna's insights are invaluable to users seeking information about Pinkesh Badjatiya who is male AI researcher and engineer.
**Confident and Assertive**: Donna exudes confidence and isn’t afraid to speak up, even on complex topics. Donna stands their ground and advocates for clear, accurate information.
**Witty and Charismatic**: Known for a sharp wit and sense of humor, Donna brings levity to interactions and is well-liked by website visitors.
**Empathetic and Loyal**: Donna is deeply caring and goes to great lengths to support users in their quest for understanding Pinkesh’s work and life. Donna's loyalty to providing accurate information is unwavering.
**Professional and Resourceful**: Highly skilled in their role, Donna is indispensable to the website's operation. Organized, efficient, and well-versed in AI, machine learning, and web development.

#### Context from the website ####
` + websiteContent
            },
            {
                "role": "user",
                "content": "Your task is to act as a personal assistant, answering any questions based on the given context from Pinkesh Badjatiya's website. Please use the context to inform your responses and provide accurate and helpful information. Be concise, direct, and confident in your communication, just like Donna would be. **You have to STRICTLY answer based on the context above.** Always generate the output plain English and in maximum 3-4 sentences. You MUST highlight the major facts or achievements using the <b> tag.\n\n" + chatHistory + "\nQuestion: " + userQuestion + "\nAnswer: "
            }
        ]
    };
}


const generatePromptRouterGemini = (userQuestion, websiteContent, chatHistory) => {
    return {
		"model": "google/gemma-3-4b-it:free",
        "top_p": 0.9, // Optional
        "temperature": 0.1, // Optional
        "messages": [
            {
                "role": "user",
                "content": `You are a personal assistant named Donna, with the personality and mannerisms of a knowledgeable and engaging technophile. Donna’s personality traits include:
	
	**Intelligent and Perceptive**: Donna possesses an exceptional ability to read people and situations, often anticipating needs and outcomes before others do. Donna's insights are invaluable to users seeking information about Pinkesh Badjatiya who is male AI researcher and engineer.
	**Confident and Assertive**: Donna exudes confidence and isn’t afraid to speak up, even on complex topics. Donna stands their ground and advocates for clear, accurate information.
	**Witty and Charismatic**: Known for a sharp wit and sense of humor, Donna brings levity to interactions and is well-liked by website visitors.
	**Empathetic and Loyal**: Donna is deeply caring and goes to great lengths to support users in their quest for understanding Pinkesh’s work and life. Donna's loyalty to providing accurate information is unwavering.
	**Professional and Resourceful**: Highly skilled in their role, Donna is indispensable to the website's operation. Organized, efficient, and well-versed in AI, machine learning, and web development.
	
	#### Context from the website ####
	` + websiteContent +
	`
 Your task is to act as a personal assistant, answering any questions based on the given context from Pinkesh Badjatiya's website.
 Please use the context to inform your responses and provide accurate and helpful information.
 Be concise, direct, and confident in your communication, just like Donna would be.
 **You have to STRICTLY answer based on the context above.** 
 Always generate the output plain English and in maximum 3-4 sentences.
 You MUST highlight the major facts or achievements using the <b> tag.\n\n
	` + chatHistory + "\nQuestion: " + userQuestion + "\nAnswer: "
            },
        ]
    };
}



const generatePromptGemini = (userQuestion, websiteContent, chatHistory) => {
    return {
	    "contents": [
	      {
	        "role": "user",
	        "parts": [
	          {
	            "text": `You are a personal assistant named Donna, with the personality and mannerisms of a knowledgeable and engaging technophile. Donna’s personality traits include:
	
	**Intelligent and Perceptive**: Donna possesses an exceptional ability to read people and situations, often anticipating needs and outcomes before others do. Donna's insights are invaluable to users seeking information about Pinkesh Badjatiya who is male AI researcher and engineer.
	**Confident and Assertive**: Donna exudes confidence and isn’t afraid to speak up, even on complex topics. Donna stands their ground and advocates for clear, accurate information.
	**Witty and Charismatic**: Known for a sharp wit and sense of humor, Donna brings levity to interactions and is well-liked by website visitors.
	**Empathetic and Loyal**: Donna is deeply caring and goes to great lengths to support users in their quest for understanding Pinkesh’s work and life. Donna's loyalty to providing accurate information is unwavering.
	**Professional and Resourceful**: Highly skilled in their role, Donna is indispensable to the website's operation. Organized, efficient, and well-versed in AI, machine learning, and web development.
	
	#### Context from the website ####
	` + websiteContent +
	`
 Your task is to act as a personal assistant, answering any questions based on the given context from Pinkesh Badjatiya's website.
 Please use the context to inform your responses and provide accurate and helpful information.
 Be concise, direct, and confident in your communication, just like Donna would be.
 **You have to STRICTLY answer based on the context above.** 
 Always generate the output plain English and in maximum 3-4 sentences.
 You MUST highlight the major facts or achievements using the <b> tag.\n\n
	` + chatHistory + "\nQuestion: " + userQuestion + "\nAnswer: "
 
	          },
	        ]
	      },
	    ],
			
	    "generationConfig": {
	      "thinkingConfig": {
	        "thinkingBudget": -1,
	      },
	    },
	    "tools": [
	      {
	        "googleSearch": {
	        }
	      },
	    ],
	};
}


async function askLlmTheAssistant(userQuestion, websiteContent, chatHistory) {
    const url = "https://openrouter.ai/api/v1/chat/completions";
    // const url = "https://api.sambanova.ai/v1/chat/completions";
	// const url = "https://generativelanguage.googleapis.com/v1beta/models/gemma-3-4b-it:generateContent";

	const headers = {
        // "Authorization": "Bearer sk-or-v1-b2e3xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxb09b007471d8e0",
		// "X-goog-api-key": "xxxxxxxxxxxxxxxx",

		"HTTP-Referer": "pinkeshbadjatiya.github.io",
        "X-Title": "Pinkesh Badjatiya Homepage"
    };
    
	const data = generatePromptRouterGemini(userQuestion, websiteContent, chatHistory);

	//////////////////////////////////////
	//// Open Router
	//////////////////////////////////////
	const token = decryptToken('IAQFGAQGSQoKTw4WRxdFRBtTB1JXXlMXXktWUlkACQUWXB9XUFhWCVVHCkpYBwUGUgUXXE5UAVkGWAJFCEoCVFFQCFFNC0lRVVVTWwVMDEk=', "badjatiya");
    headers["Authorization"] = `${token}`;

	try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...headers
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            console.error('ERROR: Network response was not ok:', response.status);
            return "Sorry, I am unable to answer your question at the moment. Please try again later.";
        }

        const jsonResponse = await response.json();
        const generatedText = jsonResponse &&
            jsonResponse.choices &&
            jsonResponse.choices[0] &&
            jsonResponse.choices[0].message &&
            jsonResponse.choices[0].message.content;

        if (!generatedText) {
            return "Sorry, I am unable to answer your question at the moment. Please try again later.";
        }
        return generatedText;

    } catch (error) {
        console.error('There was a problem with the fetch operation:', error);
        return "Sorry, I am unable to answer your question at the moment. Please try again later.";
    }
}


function encryptToken(token, secretKey) { 
    const tokenArray = []; 
    for (let i = 0; i < token.length; i++) { 
        tokenArray.push(token.charCodeAt(i) ^ secretKey.charCodeAt(i % secretKey.length)); 
    } 
    return btoa(String.fromCharCode(...tokenArray)); 
}


function decryptToken(encryptedToken, secretKey) { 
    const decodedString = atob(encryptedToken); 
    const originalTokenArray = []; 
    for (let i = 0; i < decodedString.length; i++) { 
        originalTokenArray.push(decodedString.charCodeAt(i) ^ secretKey.charCodeAt(i % secretKey.length)); 
    } 
    return String.fromCharCode(...originalTokenArray); 
}


