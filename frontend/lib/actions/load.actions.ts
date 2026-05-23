/**
 * Author: Kinjal Chowdhury
 * Date: 6-June-2024
 */
/**
 * Represents the response from the data trainer health check.
 */
interface dataTrainer {
    message: string,
    success: boolean
}

/**
 * Performs a health check on the data trainer.
 * @returns A Promise that resolves to the dataTrainer object.
 */
export const dataTrainerHealthCheck = async():Promise<dataTrainer> => {
    const data = await fetch(`${
        process.env.NEXT_PUBLIC_APP_ENV == "local"
          ? process.env.NEXT_PUBLIC_MW_URL
          : ""
      }/mwapi/scraper/health-check`)
    const response = await data.json()
    return response
}

/**
 * Loads data from a specified URL using the data trainer.
 * @param values - An object containing the URL to load.
 * @returns A Promise that resolves to the dataTrainer object.
 */
export const urlDataTrainer = async(values: {url: string}):Promise<dataTrainer> => {
    const data = await fetch(`${
        process.env.NEXT_PUBLIC_APP_ENV == "local"
          ? process.env.NEXT_PUBLIC_MW_URL
          : ""
      }/mwapi/scraper/web-loader`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(values)
    });
    const response = await data.json()
    return response
}