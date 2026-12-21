// Demo people for development. Each persona teaches two skills and wants to learn two,
// chosen so the personas overlap and form swap chains.
export const DEMO_PASSWORD = 'Demo@1234'
export const DEMO_DOMAIN = '@skillswap.demo'

export interface Persona {
  name: string
  username: string
  bio: string
  teach: [string, string]
  learn: [string, string]
}

export const PERSONAS: Persona[] = [
  { name: 'Aarav Nair', username: 'aarav_n', bio: 'Backend dev who plays guitar badly and wants to fix that.', teach: ['Python', 'Machine Learning'], learn: ['Guitar', 'Spanish'] },
  { name: 'Diya Singh', username: 'diya_s', bio: 'Music teacher by weekend, learning to code by night.', teach: ['Guitar', 'Music Theory'], learn: ['Python', 'Public Speaking'] },
  { name: 'Rohan Reddy', username: 'rohan_r', bio: 'Spanish tutor. Always up for a language exchange.', teach: ['Spanish', 'French'], learn: ['Photography', 'Excel'] },
  { name: 'Ananya Iyer', username: 'ananya_i', bio: 'Travel photographer with a soft spot for French.', teach: ['Photography', 'Video Editing'], learn: ['French', 'Cooking'] },
  { name: 'Karthik Rao', username: 'karthik_r', bio: 'Home cook, aspiring front-end developer.', teach: ['Cooking', 'Baking'], learn: ['Yoga', 'JavaScript'] },
  { name: 'Meera Pillai', username: 'meera_p', bio: 'Yoga instructor who wants to learn to cook properly.', teach: ['Yoga', 'Meditation'], learn: ['Cooking', 'Drawing'] },
  { name: 'Ishaan Gupta', username: 'ishaan_g', bio: 'Full-stack developer, piano beginner.', teach: ['JavaScript', 'React'], learn: ['UI/UX Design', 'Piano'] },
  { name: 'Priya Menon', username: 'priya_m', bio: 'Product designer who loves a good prototype.', teach: ['UI/UX Design', 'Figma'], learn: ['JavaScript', 'Photography'] },
  { name: 'Arjun Das', username: 'arjun_d', bio: 'Pianist, wants to build web apps.', teach: ['Piano', 'Singing'], learn: ['React', 'Hindi'] },
  { name: 'Sneha Joshi', username: 'sneha_j', bio: 'Hindi teacher and weekend singer.', teach: ['Hindi', 'Tamil'], learn: ['Piano', 'Public Speaking'] },
  { name: 'Vikram Shetty', username: 'vikram_s', bio: 'Corporate trainer. Chess is my other love.', teach: ['Public Speaking', 'Interview Preparation'], learn: ['Hindi', 'Chess'] },
  { name: 'Kavya Bhat', username: 'kavya_b', bio: 'Chess coach and maths nerd.', teach: ['Chess', 'Mathematics'], learn: ['Interview Preparation', 'Guitar'] },
  { name: 'Rahul Verma', username: 'rahul_v', bio: 'Excel wizard. Planning a trip to Spain.', teach: ['Excel', 'Data Analysis'], learn: ['Chess', 'Spanish'] },
  { name: 'Nisha Kumar', username: 'nisha_k', bio: 'Data analyst who needs to unwind with yoga.', teach: ['Data Analysis', 'Statistics'], learn: ['Yoga', 'Python'] },
  { name: 'Aditya Sharma', username: 'aditya_s', bio: 'Illustrator. Spreadsheets scare me.', teach: ['Drawing', 'Digital Art'], learn: ['Data Analysis', 'Baking'] },
  { name: 'Pooja Patel', username: 'pooja_p', bio: 'Baker and gardener, learning to draw.', teach: ['Baking', 'Gardening'], learn: ['Drawing', 'Fitness Training'] },
  { name: 'Siddharth Joshi', username: 'siddharth_j', bio: 'Personal trainer, curious about AI.', teach: ['Fitness Training', 'Running'], learn: ['Gardening', 'Machine Learning'] },
  { name: 'Lakshmi Nair', username: 'lakshmi_n', bio: 'ML engineer training for a half marathon.', teach: ['Machine Learning', 'Statistics'], learn: ['Running', 'Japanese'] },
  { name: 'Manoj Gupta', username: 'manoj_g', bio: 'Japanese teacher, wants to learn video editing.', teach: ['Japanese', 'Korean'], learn: ['Machine Learning', 'Video Editing'] },
  { name: 'Divya Iyer', username: 'divya_i', bio: 'Video editor and K-drama fan.', teach: ['Video Editing', 'Animation'], learn: ['Korean', 'Singing'] },
  { name: 'Harish Reddy', username: 'harish_r', bio: 'Content writer, ready to learn SEO.', teach: ['Content Writing', 'Blogging'], learn: ['Video Editing', 'SEO'] },
  { name: 'Swati Rao', username: 'swati_r', bio: 'SEO specialist who wants to learn Python.', teach: ['SEO', 'Digital Marketing'], learn: ['Content Writing', 'Python'] },
  { name: 'Nikhil Menon', username: 'nikhil_m', bio: 'Career coach with a violin in the corner.', teach: ['Resume Writing', 'Time Management'], learn: ['SEO', 'Violin'] },
  { name: 'Tanvi Das', username: 'tanvi_d', bio: 'Classical violinist and maths tutor.', teach: ['Violin', 'Carnatic Music'], learn: ['Resume Writing', 'Mathematics'] },
]
