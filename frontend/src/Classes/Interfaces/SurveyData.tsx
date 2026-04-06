// values and types for pre-survey information
interface SurveyData {
    name: string,
    type: string,
    numSections: number,
    sections: Array<string>,
    description: string,
    numRecorders: number,
    recorderNames: Array<string>,
    location: string,
    windSpeed: number,
    cloudCoverage: number,
    temperature: number,
    longitude: number,
    latitude: number
}

export default SurveyData;