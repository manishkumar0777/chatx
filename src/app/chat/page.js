'use client'
import React from 'react';
import axios from 'axios';
import Markdown from "markdown-to-jsx";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";

import { Plus, Mic, Send, ArrowBigRight, Speaker, Volume2, Square } from "lucide-react"

const Chat = () => {

    const OLLAMA_URL = 'http://localhost:11434/api/chat';

    //state
    const [messages, setMessages] = React.useState([]);
    const [input, setInput] = React.useState('');
    const [speakingId, setSpeakingId] = React.useState(null);

    const { transcript, listening, resetTranscript } = useSpeechRecognition();

    //voice recognization
    React.useEffect(() => {
        if (transcript) 
            setInput(transcript);
            console.log(transcript);
    }, [transcript]);

    //send message function
    const sendMessage = async () => {
        if (!input.trim()) return;

        const newMessage = { text: input, sender: 'user' };
        setMessages(prev => [...prev, newMessage]);
        // calling  api
        try {
            const prompt = input;
            setInput('');
            const response = await axios.post(OLLAMA_URL, {
                model: 'gemma:2b',
                messages: [
                    { role: 'system', content: "Always respond in well-formatted Markdown with proper spacing and code blocks where needed." },
                    { role: 'user', content: prompt }
                ],
                stream: false
            });

            if (response.status !== 200) {
                throw new Error('Response not fetched');
            }
            const botReply = response.data.message?.content || "⚠️ Empty reply";
            const newMessage = { text: botReply, sender: 'bot' };
            setMessages(prev => [...prev, newMessage]);

        } catch (err) {
            console.error('Calling api error:', err);
            return 'API calling  error';
        }
    }

    // Remove emojis & extra symbols before speaking
    const cleanText = (text) => {
        return text.replace(
            /([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDD00-\uDFFF])/g,
            ''
        );
    };

    // TTS for the reply recieved
    const speakText = (id, msg) => {
        if ('speechSynthesis' in window) {

            //checking and canceling if any messge of same index is playying
            if (speakingId === id) {
                window.speechSynthesis.cancel();
                setSpeakingId(null);
                return;
            }

            window.speechSynthesis.cancel(); // cancel if anything is speaked

            //speak
            const cleanTxt = cleanText(msg)
            const utterance = new SpeechSynthesisUtterance(cleanTxt);
            utterance.lang = "en-US" // can set differnet language
            utterance.onend = () => setSpeakingId(null);
            setSpeakingId(id);
            speechSynthesis.speak(utterance);

        } else {
            alert("Your Browser doesn't support SpeechSynthesis")
        }
    };

    return (
        <div className='p-8 min-h-screen bg-[#23232b] items-center justify-center flex'>
            <div className="max-w-6xl w-full h-[90vh] flex flex-col border border-gray-200 p-4 mx-auto bg-[#23232b] shadow-lg rounded-xl" >
                <div className="flex-1 p-4 overflow-y-auto rounded-md">
                    <h2 className="text-gray-300 font-bold text-xl ">ChatX</h2>
                    <hr className="my-4 border-gray-700" />
                    {/* Chat  section */}
                    <div className="flex-1 overflow-y-auto space-y-2">
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"
                                    }`}
                            >
                                <div
                                    className={`p-3 rounded-2xl max-w-xs text-sm ${msg.sender === "user"
                                        ? "bg-gray-600 text-white rounded-br-none"
                                        : "text-gray-200 rounded-bl-none"
                                        }`}
                                >
                                    <Markdown
                                        options={{
                                            forceBlock: true, // ensures paragraphs respected
                                            overrides: {
                                                p: {
                                                    component: (props) => <p className="text-gray-200 text-sm mb-2" {...props} />,
                                                },
                                                strong: {
                                                    component: (props) => <strong className="font-bold text-md text-white" {...props} />,
                                                },
                                                code: {
                                                    component: (props) => <code className="bg-gray-700 px-1 rounded text-pink-400" {...props} />,
                                                },
                                            },
                                        }}
                                    >
                                        {msg.text}
                                    </Markdown>

                                    {/* speker for the bots message */}
                                    {msg.sender === 'bot' && (
                                        <button className='mx-1 my-1 flex items-center justify-center' onClick={() => speakText(index, msg.text)}>
                                            {speakingId === index
                                                ? <Square className="w-4 h-4  text-gray-300 hover:text-white" />
                                                : <Volume2 className="w-4 h-4 text-gray-300 hover:text-white" />

                                            }
                                        </button>
                                    )}

                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Input section */}
                <div className="flex items-center  h-1/10 bg-[#2a2a2f] rounded-full px-4 py-2 space-x-3">
                    <Plus className="text-gray-400 hover:text-white w-6 h-6" />

                    <input
                        type="text"
                        placeholder="Ask anything"
                        className="flex-1 bg-transparent outline-none text-white placeholder-gray-400"
                        value={input}
                        onChange={(e) => setInput(e.target.value ?? '')}
                        onKeyDown={(e) => { if (e.key === 'Enter') sendMessage() }}
                    />

                    <button
                        onClick={() => {
                            if (listening) {
                                SpeechRecognition.stopListening();
                                resetTranscript(); // optional, clear old text
                            } else {
                                SpeechRecognition.startListening({ continuous: true, interimResults: true, language: "en-US"  });
                            }
                        }}
                        className="p-2 rounded-full hover:bg-gray-600"
                    >
                        <Mic className={`w-6 h-6 ${listening ? "text-red-400" : "text-gray-400"}`} />
                    </button>

                    <button
                        className="bg-gray-700 p-2 rounded-full hover:bg-gray-600"
                        onClick={sendMessage}
                    >
                        <ArrowBigRight className="w-5 h-5 text-white" />
                    </button>
                </div>
            </div>
        </div>
    )
}

export default Chat