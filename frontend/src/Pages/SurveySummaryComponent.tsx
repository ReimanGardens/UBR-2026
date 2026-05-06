import "../App.css";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import React, { JSX, useEffect, useState } from "react";
import { APIProvider, Map, Polyline, AdvancedMarker, Pin } from "@vis.gl/react-google-maps";

import { T } from '../tokens';
import { useLocation, useNavigate } from "react-router-dom";
import SurveyData from "../Classes/Interfaces/SurveyData.tsx";
import ButterflySightings from "../Classes/Interfaces/ButterflySightings.tsx";
import Butterfly from "../Classes/Butterfly.tsx";

class SurveyLocation {
    public time: number;
    public latitude: number
    public longitude: number

    constructor (time: number, latitude: number, longitude: number) {
        this.time = time;
        this.latitude = latitude;
        this.longitude = longitude;
    }
}

const SurveySummary = () => {
    const apiKey = process.env.REACT_APP_GOOGLE_MAPS_API_KEY as string;

    const [surveyId, setSurveyId] = useState<number>();
    const [survey, setSurvey] = useState<SurveyData>();
    const [surveyTime, setSurveyTime] = useState({startTime: 0, endTime: 0, secondsElapsed: 0})
    const [surveySightings, setSurveySightings] = useState<Array<{butterfly: Butterfly, sightings: ButterflySightings}>>();
    const [surveyLocations, setSurveyLocations] = useState<Array<SurveyLocation>>();
    const [map, setMap] = useState<JSX.Element>();
    const [activeView, setActiveView] = useState<"summary" | "butterflies">("summary");
    const [curSection, setCurrentSection] = useState(0);
    const [sectionOptions, setSectionOptions] = useState<Array<JSX.Element>>();

    const navigate = useNavigate();

    const fetchSurvey = (id: number) => {
        fetch(`api/surveys/${id}`)
            .then((response) => response.json())
            .then((data) => {
                setSurvey({
                    name: data.name,
                    type: data.type,
                    numSections: data.numSections,
                    sections: data.sections,
                    description: data.description,
                    numRecorders: data.numRecorders,
                    recorderNames: data.recorderNames,
                    location: data.location,
                    windSpeed: data.windSpeed,
                    cloudCoverage: data.cloudCoverage,
                    temperature: data.temperature,
                    latitude: data.latitude,
                    longitude: data.longitude
                })
                setSurveyTime({startTime: data.startTime, endTime: data.endTime, secondsElapsed: data.secondsElapsed})

            })
            .catch((error) => {
                console.error("Error fetching survey:", error);
                alert("Error fetching survey: " + error.message); // Display alert if there's an error
            });

        fetch(`api/surveys/${id}/details`)
            .then((response) => response.json())
            .then((data) => {
                let butterflySightings = []
                for(let i = 0; i < data.length; i++) {
                    let recordedButterfly = new Butterfly(data[i].butterfly.id, data[i].butterfly.commonName, data[i].butterfly.scientificName, data[i].butterfly.commonFamilyName, data[i].butterfly.scientificFamilyName, data[i].butterfly.commonSubfamilyName, data[i].scientificSubfamilyName, data[i].states);
                    butterflySightings.push({butterfly: recordedButterfly, sightings: {speciesId: data[i].butterfly.id, sectionSightings: data[i].sectionCounts, total: data[i].total}})
                }
                setSurveySightings(butterflySightings);

            })

        fetch(`api/surveys/${id}/locations`)
            .then((response) => response.json())
            .then((data) => {
                let surveyLocations: Array<SurveyLocation> = [];
                for(let i = 0; i < data.length; i++) {
                    surveyLocations.push(new SurveyLocation(data[i].timeOffset, data[i].latitude, data[i].longitude))
                }
                setSurveyLocations(surveyLocations);
            })
            .catch((error) => {
                console.error("Error fetching survey:", error);
                alert("Error fetching survey: " + error.message); // Display alert if there's an error
            });
    }

    const initMap = (locations: Array<SurveyLocation>) => {
        if (locations.length === 0) return;

        const meanLat = locations.reduce((sum, loc) => sum + loc.latitude, 0) / locations.length;
        const meanLng = locations.reduce((sum, loc) => sum + loc.longitude, 0) / locations.length;

        const routePath = locations.map(loc => ({ lat: loc.latitude, lng: loc.longitude }));
        setMap(
            <Map defaultZoom={15} defaultCenter={{lat: meanLat, lng: meanLng}} mapId="d8fafa87f8f6da3abba375ce">
                <Polyline path={routePath} strokeColor={T.forestDeep}/>
                {locations.map((loc, idx) => (
                    <AdvancedMarker key={idx} position={{lat: loc.latitude, lng: loc.longitude}} title="buh">
                        <Pin
                            background={'#0f9d58'}
                            borderColor={'#006425'}
                            glyphColor={'#60d98f'}
                        />
                    </AdvancedMarker>
                ))}
            </Map>
        );
    }

    const getTotalSightings = () => {
        if(surveySightings) {
            let sum = 0;
            for(let i = 0; i < surveySightings.length; i++) {
                sum += surveySightings[i].sightings.total;
            }
            return sum;
        } else {
            return 0;
        }
    }

    const secondsToDate = (seconds: number) => {
        let date = new Date(1970, 0, 0);
        date.setSeconds(seconds);
        return date.toLocaleString();
    }

    const downloadCSV = (info: number) => {
        switch (info) {
            case (0): {
                let cols = ["name", "type", "numSections", "sections", "description", "numRecorders", "recorderNames", "location", "windSpeed", "cloudCoverage", "temperature", "latitude", "longitude"];
                let surveyInfo = [survey?.name, survey?.type, survey?.numSections, survey?.sections, survey?.description, survey?.numRecorders, survey?.recorderNames, survey?.location, survey?.windSpeed, survey?.cloudCoverage, survey?.temperature, survey?.latitude, survey?.longitude]
                let csvContent = "data:text/csv;charset=utf-8,"
                csvContent += cols.join(",") + "\r\n" + surveyInfo.join(",");
                
                let encodedUri = encodeURI(csvContent);
                let link = document.createElement("a");
                link.setAttribute("href", encodedUri);
                link.setAttribute("download", "survey_information.csv");
                document.body.appendChild(link); // Required for FF

                link.click(); 
                break;
            }
            case (1): {
                let cols = ["id", "commonName", "scientificName", "commonFamilyName", "scientificFamilyName", "commonSubfamilyName", "scientificSubfamilyName"];
                if(survey?.type === "pollard") {
                    for(let i = 0; i < survey?.numSections; i++) {
                        cols.push(String.fromCharCode(65 + Number(i))); 
                    }
                }
                cols.push("total");
                let csvContent = "data:text/csv;charset=utf-8,"
                csvContent += cols.join(",") + "\r\n"
                if(surveySightings) {
                    for(let i = 0; i < surveySightings.length; i++) {
                        let sightingInfo = [surveySightings[i].butterfly.id, surveySightings[i].butterfly.commonName, surveySightings[i].butterfly.scientificName, surveySightings[i].butterfly.commonFamilyName, surveySightings[i].butterfly.scientificFamilyName, surveySightings[i].butterfly.commonSubfamilyName, surveySightings[i].butterfly.scientificSubfamilyName, surveySightings[i].sightings.sectionSightings, surveySightings[i].sightings.total]
                        csvContent += sightingInfo + "\r\n";
                    }
                    let encodedUri = encodeURI(csvContent);
                    let link = document.createElement("a");
                    link.setAttribute("href", encodedUri);
                    link.setAttribute("download", "survey_sightings.csv");
                    document.body.appendChild(link); // Required for FF

                    link.click(); 
                }
                break;
            }
            case (2): {
                let cols = ["time", "latitude", "longitude"];
                let csvContent = "data:text/csv;charset=utf-8,"
                csvContent += cols.join(",") + "\r\n"
                if(surveyLocations) {
                    for(let i = 0; i < surveyLocations.length; i++) {
                        let locationInfo = [surveyLocations[i].time, surveyLocations[i].latitude, surveyLocations[i].longitude];
                        csvContent += locationInfo + "\r\n";
                    }

                    let encodedUri = encodeURI(csvContent);
                    let link = document.createElement("a");
                    link.setAttribute("href", encodedUri);
                    link.setAttribute("download", "survey_locations.csv");
                    document.body.appendChild(link); // Required for FF

                    link.click(); 
                } 
                break;
            }       
        }
    }

    const addSectionOptions = () => {
            const newSectionOption = (index: number) => {
                return(
                    <option className="dropdown-item" value={String(index)}>{String.fromCharCode(65 + Number(index))}</option>
                )
            }
            if(survey?.type == "pollard") {
                let modifySectionOptions = new Array<JSX.Element>();
                for(let i = 0; i < survey.numSections; i++) {
                    modifySectionOptions.push(newSectionOption(i));
                }
                setSectionOptions(modifySectionOptions);
                (document.getElementById("currentSection") as HTMLElement).style.display = "block";
            } else{
                (document.getElementById("currentSection") as HTMLElement).style.display = "none";
            }
        }
    
    const changeSection = (e: React.FocusEvent<HTMLSelectElement>) => {
            let {name, value} = e.target;
            setCurrentSection(Number(value)); 
        }

    useEffect(() => {
        if(localStorage.getItem("surveyId")) {
            let surveyId = Number(localStorage.getItem("surveyId") as string);
            setSurveyId(surveyId);
            fetchSurvey(surveyId);
        } else {
            navigate("/menu");
        }
        
    }, []);

    useEffect(() => {
        if (surveyLocations && surveyLocations.length > 0) {
            initMap(surveyLocations);
        }
    }, [surveyLocations]);

    return (
        <div style={{backgroundColor: T.bg, justifyContent: "center", alignItems: "center"}}>
            <div id="summary" className="m-2">
                <div className="mb-3" style={{ borderBottom: "2px solid #ddd" }}>
                    <div className="btn-group" role="presentation">
                        <button
                            className={`btn ${activeView === "summary" ? "btn-primary" : "btn-outline-primary"}`}
                            onClick={() => setActiveView("summary")}
                        >
                            Summary
                        </button>
                        <button
                            className={`btn ${activeView === "butterflies" ? "btn-primary" : "btn-outline-primary"}`}
                            onClick={() => setActiveView("butterflies")}
                        >
                            Butterflies Seen
                        </button>

                    </div>
                </div>

                {activeView === "summary" && (
                    <>
                        <div id="surveyInfo">
                            <h1>{survey?.name}</h1>
                            <p>{survey?.type == "pollard" ? "Pollard" : survey?.type == "meandering" ? "Meandering" : "Incidental"} Survey</p>
                            <p>Started at {secondsToDate(surveyTime.startTime)}</p>
                            <p>Ended at {secondsToDate(surveyTime.endTime)}</p>
                            <p>Time elapsed: {new Date(surveyTime.secondsElapsed * 1000).toISOString().slice(11, 19)}</p>
                            <br></br>
                            <p>Unique species surveyed: {surveySightings?.length}</p>
                            <p>Total butterflies surveyed: {getTotalSightings()}</p>
                            <br></br>
                        </div>
                        <div id="mapContainer" style={{height: "375px"}}>
                            <APIProvider apiKey={apiKey} >
                                <div id="map" style={{height: "100%", width:"100%"}}>
                                    {map}
                                </div>
                            </APIProvider>
                        </div>
                        <div id="downloads" className="justify-content-center">
                            <button className="btn btn-primary" onClick={(e) => downloadCSV(0)}>Download Survey Information</button>
                            <button className="btn btn-primary" onClick={(e) => downloadCSV(1)}>Download Sightings</button>
                            <button className="btn btn-primary" onClick={(e) => downloadCSV(2)}>Download Locations</button>
                        </div>
                    </>
                )}

                {activeView === "butterflies" && (
                <div>
                    {survey?.type === "pollard" && (
                    <div id="sectionSelect">
                        <select id="currentSectionDropdown" className="btn btn-outline-secondary dropdown-toggle mx-2" onChange={changeSection}>
                            {sectionOptions}
                        </select>
                    </div>)}
                    <div className="table-responsive">
                        <table className="table table-striped table-hover">
                            <thead className="table-dark">
                                <tr>
                                    <th>Common Name</th>
                                    <th>Scientific Name</th>
                                    <th>Family</th>
                                    <th>Subfamily</th>
                                    {survey?.type === "pollard" && <th>Section Sightings</th>}
                                    <th>Total Sightings</th>
                                </tr>
                            </thead>
                            <tbody>
                                {surveySightings?.map((item, idx) => (
                                    <tr key={idx}>
                                        <td>{item.butterfly.commonName}</td>
                                        <td><em>{item.butterfly.scientificName}</em></td>
                                        <td>{item.butterfly.commonFamilyName}</td>
                                        <td>{item.butterfly.commonSubfamilyName}</td>
                                        <td>{item.sightings.total}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {(!surveySightings || surveySightings.length === 0) && (
                            <p className="text-center text-muted mt-3">No butterflies recorded</p>
                        )}
                    </div>
                </div>
                )}
            </div>
        </div>
    );

}

export default SurveySummary;