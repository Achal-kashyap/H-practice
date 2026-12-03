
import Groq from "groq-sdk";

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({
            error: "Method not allowed"
        });
    }

    try {
        const { subjects, examDate, hours } = req.body;

        if (!subjects || !examDate || !hours) {
            return res.status(400).json({
                error: "Please fill all fields"
            });
        }

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are a helpful study planner. Create realistic study timetables with breaks and revision."
                },
                {
                    role: "user",
                    content: `Create a study timetable.
                    Subjects: ${subjects}
                    Exam date: ${examDate}
                    Daily study hours: ${hours}`
                }
            ],
            model: "llama-3.3-70b-versatile"
        });

        return res.status(200).json({
            timetable: completion.choices[0].message.content
        });

    } catch (error) {
        console.error("Groq API error:", error.message);

        return res.status(500).json({
            error: "AI timetable could not be generated"
        });
    }
}
