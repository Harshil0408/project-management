import { Loader } from "lucide-react"

const CustomLoader = () => {
    return (
        <div className="flex items-center justify-center h-full">
            <Loader className="w-10 h-10 animate-spin" />
        </div>
    )
}

export default CustomLoader
