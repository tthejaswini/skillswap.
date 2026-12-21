import PageHeading from '../utils/PageHeading'

export default function Contact() {
    return (
        <div className="flex flex-col items-center px-4 my-5 text-gray-900 dark:text-white">
            <PageHeading>Contact</PageHeading>
            <div className="max-w-lg w-full border-2 border-blue-600 dark:border-blue-500 rounded-lg bg-slate-200 dark:bg-gray-900 p-8 text-center">
                <p className="mb-4 text-gray-700 dark:text-gray-300">
                    Questions, feedback or ideas for SkillSwap? We would love to hear from you.
                </p>
                <a href="mailto:hello@skillswap.example" className="text-blue-600 dark:text-blue-500 font-semibold hover:underline">
                    hello@skillswap.example
                </a>
            </div>
        </div>
    )
}
