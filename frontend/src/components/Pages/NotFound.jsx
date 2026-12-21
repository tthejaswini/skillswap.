import { Link } from 'react-router-dom'
import PageHeading from '../utils/PageHeading'

export default function NotFound() {
    return (
        <div className="flex flex-col items-center px-4 my-10 text-gray-900 dark:text-white">
            <PageHeading>404</PageHeading>
            <p className="mb-6 text-gray-700 dark:text-gray-300">This page does not exist.</p>
            <Link to="/" className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700">Back to home</Link>
        </div>
    )
}
