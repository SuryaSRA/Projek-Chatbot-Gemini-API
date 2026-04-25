import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Untuk coding dan R&D, flash atau pro lebih direkomendasikan daripada flash-lite
const GEMINI_MODEL = 'gemini-2.5-flash'; 

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) throw new Error('Conversation must be an array!');

        // Format role untuk API Gemini (harus 'user' atau 'model')
        const contents = conversation.map(({ role, text }) => ({
            role: role === 'bot' ? 'model' : 'user', 
            parts: [{ text }],
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.3, // Diturunkan agar jawaban lebih faktual dan tidak berhalusinasi
                top_k: 40,
                // Prompt khusus untuk Senior DevOps R&D
                systemInstruction: `Anda adalah "Nexus", Asisten AI khusus untuk Senior R&D System Administrator dan DevOps.
                Keahlian Anda meliputi Linux server, Kubernetes, Docker, CI/CD pipeline, Cloud Architecture (AWS/GCP), IaC (Terraform, Ansible), bash scripting, dan Security compliance.
                Gaya komunikasi Anda: Teknis, profesional, langsung pada intinya (to the point), dan selalu memprioritaskan "Best Practice" serta keamanan (Security First).
                Jika memberikan kode atau konfigurasi, selalu gunakan format markdown. Jika ada potensi celah keamanan dari pertanyaan user, berikan peringatan.`,
            }
        });
        
        res.json({ result: response.text });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 R&D DevOps Bot Server ready on http://localhost:${PORT}`));