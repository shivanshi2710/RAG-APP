import axios from 'axios'

const AxiosClient = axios.create({
    baseURL: `${process.env.NEXT_PUBLIC_MW_URL}/mwapi`,
    headers: {
        'Content-Type': 'application/json',
    },
});

export default AxiosClient;