import { Button } from './ui/button'
import { useNavigate } from 'react-router'
import { ArrowLeft } from 'lucide-react';

const BackButton = () => {

    const naviagate = useNavigate();

    return (
        <Button
            variant={"outline"}
            size={"sm"}
            onClick={() => naviagate(-1)}
            className='p-4 mr-4 my-4 cursor-pointer'
        >
            <ArrowLeft className='w-4 h-4' />
            Back
        </Button>
    );
};

export default BackButton
