// Seeds the database with a curated skill list and demo users.
// Usage:  node seed.js            (from the backend folder)
// Safe to re-run: skills are upserted, demo users (@skillswap.demo) are replaced.
require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const { generateUsername } = require('unique-username-generator')
const Skill = require('./models/skillModel')
const User = require('./models/userModel')

const DEMO_DOMAIN = '@skillswap.demo'
const DEMO_PASSWORD = 'Demo@1234'

const SKILLS = {
    Programming: ['Python', 'JavaScript', 'React', 'Node.js', 'Java', 'C++', 'SQL', 'HTML & CSS', 'Git & GitHub', 'Data Structures', 'Machine Learning', 'Android Development', 'Linux & Shell', 'Cybersecurity Basics'],
    'Data & Office': ['Excel', 'Data Analysis', 'Power BI', 'Statistics', 'Google Sheets', 'Technical Writing', 'LaTeX'],
    Design: ['UI/UX Design', 'Figma', 'Graphic Design', 'Photoshop', 'Illustrator', 'Logo Design', 'Canva', 'Typography'],
    Creative: ['Photography', 'Video Editing', 'Drawing', 'Sketching', 'Watercolor Painting', 'Calligraphy', 'Digital Art', 'Animation', 'Content Writing', 'Creative Writing', 'Blogging', 'Storytelling'],
    Music: ['Guitar', 'Piano', 'Singing', 'Violin', 'Drums', 'Music Production', 'Ukulele', 'Flute', 'Carnatic Music', 'Music Theory'],
    Languages: ['English Speaking', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Spanish', 'French', 'German', 'Japanese', 'Korean', 'Sanskrit', 'Sign Language'],
    'Business & Career': ['Public Speaking', 'Resume Writing', 'Interview Preparation', 'Digital Marketing', 'SEO', 'Social Media Marketing', 'Entrepreneurship', 'Personal Finance', 'Stock Market Basics', 'Project Management', 'Negotiation', 'Leadership'],
    'Academics & Science': ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Research Writing', 'Quantitative Aptitude', 'Logical Reasoning', 'Electronics', 'Arduino', 'Robotics'],
    'Health & Wellness': ['Yoga', 'Meditation', 'Fitness Training', 'Running', 'Nutrition Basics', 'Mental Wellbeing', 'Swimming', 'Cycling'],
    'Food & Home': ['Cooking', 'Baking', 'South Indian Cooking', 'Meal Prep', 'Gardening', 'Home Organizing'],
    'Games & Hobbies': ['Chess', 'Rubik\'s Cube', 'Sudoku Strategies', 'Origami', 'Knitting', 'Crochet', 'Board Games', 'Magic Tricks'],
    'Life Skills': ['Time Management', 'Study Techniques', 'Speed Reading', 'Memory Techniques', 'Driving', 'Travel Planning', 'First Aid', 'Basic Car Maintenance'],
}

const FIRST = ['Aarav', 'Diya', 'Rohan', 'Ananya', 'Karthik', 'Meera', 'Ishaan', 'Priya', 'Arjun', 'Sneha', 'Vikram', 'Kavya', 'Rahul', 'Nisha', 'Aditya', 'Pooja', 'Siddharth', 'Lakshmi', 'Manoj', 'Divya', 'Harish', 'Swati', 'Nikhil', 'Tanvi']
const LAST = ['Sharma', 'Iyer', 'Reddy', 'Nair', 'Patel', 'Gupta', 'Menon', 'Rao', 'Singh', 'Das', 'Kumar', 'Joshi', 'Pillai', 'Verma', 'Bhat', 'Shetty']

// Each demo persona: what they teach and what they want to learn (names must exist in SKILLS).
const PERSONAS = [
    ['Python', 'Machine Learning', 'Guitar', 'Spanish'],
    ['Guitar', 'Music Theory', 'Python', 'Public Speaking'],
    ['Spanish', 'French', 'Photography', 'Excel'],
    ['Photography', 'Video Editing', 'French', 'Cooking'],
    ['Cooking', 'Baking', 'Yoga', 'JavaScript'],
    ['Yoga', 'Meditation', 'Cooking', 'Drawing'],
    ['JavaScript', 'React', 'UI/UX Design', 'Piano'],
    ['UI/UX Design', 'Figma', 'JavaScript', 'Photography'],
    ['Piano', 'Singing', 'React', 'Hindi'],
    ['Hindi', 'Tamil', 'Piano', 'Public Speaking'],
    ['Public Speaking', 'Interview Preparation', 'Hindi', 'Chess'],
    ['Chess', 'Mathematics', 'Interview Preparation', 'Guitar'],
    ['Excel', 'Data Analysis', 'Chess', 'Spanish'],
    ['Data Analysis', 'Statistics', 'Yoga', 'Python'],
    ['Drawing', 'Digital Art', 'Data Analysis', 'Baking'],
    ['Baking', 'Gardening', 'Drawing', 'Fitness Training'],
    ['Fitness Training', 'Running', 'Gardening', 'Machine Learning'],
    ['Machine Learning', 'Statistics', 'Running', 'Japanese'],
    ['Japanese', 'Korean', 'Machine Learning', 'Video Editing'],
    ['Video Editing', 'Animation', 'Korean', 'Singing'],
    ['Content Writing', 'Blogging', 'Video Editing', 'SEO'],
    ['SEO', 'Digital Marketing', 'Content Writing', 'Python'],
    ['Resume Writing', 'Time Management', 'SEO', 'Violin'],
    ['Violin', 'Carnatic Music', 'Resume Writing', 'Mathematics'],
]

const BIOS = [
    'Happy to teach what I know, and eager to learn something new every week.',
    'Learning by teaching. Let\'s swap an hour a week!',
    'Beginner-friendly teacher here. No question is too basic.',
    'Always up for a coffee chat and a good skill swap.',
    'I believe everyone has something to teach.',
]

async function main() {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/SkillSwapDB'
    await mongoose.connect(uri)

    // 1. Skills (upsert so re-running never duplicates)
    const idByName = {}
    let total = 0
    for (const [category, names] of Object.entries(SKILLS)) {
        for (const name of names) {
            const skill = await Skill.findOneAndUpdate({ name }, { name, category }, { upsert: true, new: true })
            idByName[name] = skill._id
            total++
        }
    }
    console.log(`Skills ready: ${total} in ${Object.keys(SKILLS).length} categories`)

    // 2. Demo users (replace any previous demo users)
    const removed = await User.deleteMany({ email: { $regex: `${DEMO_DOMAIN}$` } })
    const hashed = await bcrypt.hash(DEMO_PASSWORD, 10)
    const usedNames = new Set()
    let created = 0
    for (let i = 0; i < PERSONAS.length; i++) {
        const [t1, t2, w1, w2] = PERSONAS[i]
        const fname = FIRST[i % FIRST.length]
        const lname = LAST[(i * 5 + 3) % LAST.length]
        let username
        do { username = generateUsername('', 0, 15) } while (usedNames.has(username) || await User.findOne({ username }))
        usedNames.add(username)
        for (const n of [t1, t2, w1, w2]) if (!idByName[n]) throw new Error(`Unknown skill in persona ${i}: ${n}`)
        await User.create({
            fname, lname, username,
            email: `${fname}.${lname}${i + 1}${DEMO_DOMAIN}`.toLowerCase(),
            password: hashed,
            bio: BIOS[i % BIOS.length],
            skills: [idByName[t1], idByName[t2]],
            interests: [idByName[w1], idByName[w2]],
        })
        created++
    }
    console.log(`Demo users: removed ${removed.deletedCount} old, created ${created} (password for all: ${DEMO_PASSWORD})`)
    await mongoose.disconnect()
}

main().catch(err => { console.error(err); process.exit(1) })
