import "../App.css";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import { JSX, useEffect, useState } from "react";

import Butterfly from "../Classes/Butterfly.tsx"
import { useLocation, useNavigate } from "react-router-dom";

const NUM_SECTIONS = 5;

enum Filter {
    SPECIES = 0,
    FAMILY = 1,
    FAVORITES = 2
}

class SurveyLocation {
    public time: number;
    public location: GeolocationPosition;

    constructor (time: number, location: GeolocationPosition) {
        this.time = time;
        this.location = location;
    }
}

interface ButterflySightings {
    speciesId: number,
    sectionSightings: Array<number>,
    total: number
}

interface SurveyDetails {
    surveyId: number;
    time: number;
    sightings: Array<ButterflySightings>
    locations: Array<SurveyLocation>
}

class ButterflyFamily {
    public commonName: string;
    public scientificName: string;
    public subfamilyList: Array<ButterflySubfamily>

    constructor(commonName: string, scientificname: string) {
        this.commonName = commonName;
        this.scientificName = scientificname;
        this.subfamilyList = [];
    }
}

class ButterflySubfamily {
    public commonName: string;
    public scientificName: string;
    public speciesList: Array<Butterfly>

    constructor(commonName: string, scientificname: string) {
        this.commonName = commonName;
        this.scientificName = scientificname;
        this.speciesList = [];
    }
}

const SurveyRecording = () => {
    const [userId, setUserId] = useState();
    const [surveyId, setSurveyId] = useState();
    const [surveyType, setSurveyType] = useState();
    
    const navigate = useNavigate();

    const [butterflies, setButterflies] = useState<Array<Butterfly>>([]);
    const [butterflyFamilies, setButterflyFamilies] = useState(Array<ButterflyFamily>);
    
    const [filter, setFilter] = useState<Filter>(Filter.SPECIES);
    const [search, setSearch] = useState("");
    const [stateLocation, setStateLocation] = useState("");
    
    const [butterflySightings, setButterflySightings] = useState<Map<string, ButterflySightings>>(new Map<string, ButterflySightings>());
    const [locationsTracked, setLocationsTracked] = useState<Array<SurveyLocation>>([]);

    const [butterflyInputs, setButterflyInputs] = useState<Array<JSX.Element>>([]);
    const [secondsElapsed, setSecondsElapsed] = useState(0);
    const [timerId, setTimerId] = useState(0);

    const fetchButterflies = () => {
        // fetch("http://localhost:8080/api/butterflies")
        //     .then((response) => response.json())
        //     .then((data) => {
        //         butterflies = [];
        //         let dataLen = data.length;
        //         for(let i = 0; i < dataLen; i++) {
        //             butterflies.push(new Butterfly(data[i].id, data[i].commonName, data[i].scientificName, data[i].family, data[i].description, data[i].states));
        //         }
        //         alert(butterflies.length);
        //         mapButterfliesToFamilies();
        //         addButterflySpeciesRecording();
        //     })
        //     .catch((error) => {
        //         console.error("Error fetching butterflies:", error);
        //         alert("Error fetching butterflies: " + error.message); // Display alert if there's an error
        //     });

        let addedButterflies: Array<Butterfly> = []; 
        addedButterflies.push(new Butterfly(1, "Hackberry Emperor", "Asterocampa celtis", "Brush-footed Butterflies", "Nymphalidae", "Emperors", "Apaturinae", ["AL", "AR", "AZ", "CA", "CO", "CT", "DE", "FL", "GA", "IA", "IL", "IN", "KS", "KY", "LA", "MA", "MD", "MI", "MN", "MO", "MS", "NC", "ND", "NE", "NJ", "NM", "NV", "NY", "OH", "OK", "PA", "RI", "SD", "TN", "TX", "UT", "VA", "VT", "WI", "WV", "WY"]));
        addedButterflies.push(new Butterfly(2, "Dusky Emperor", "Asterocampa idyja", "Brush-footed Butterflies", "Nymphalidae", "SubA", "Apaturinae", ["AZ"]));
        addedButterflies.push(new Butterfly(3, "Silver Emperor", "Doxocopa laure", "Brush-footed Butterflies", "Nymphalidae", "Emperors", "Apaturinae", ["TX"]));
        addedButterflies.push(new Butterfly(4, "Orange Banner", "Temenis laothoe", "Brush-footed Butterflies", "Nymphalidae", "Tropical Brushfoots", "Biblidinae", ["IA", "NE", "AL"]));
        addedButterflies.push(new Butterfly(5, "Costa-spotted Mimic-White", "Enantia albania", "Whites and Sulphurs", "Pieridae", "Mimic-Whites", "Dismorphiinae", ["TX"]));
        setButterflies(addedButterflies);
    }

    const mapButterfliesToFamilies = () => {
        let butterfliesLen = butterflies.length;
        let modifyFamilies = new Array<ButterflyFamily>

        for(let i = 0; i < butterfliesLen; i++) {
            let curButterfly = butterflies[i];
            let curFamily = null;
            for(let j = 0; j < modifyFamilies.length; j++) {
                if(curButterfly.scientificFamilyName === modifyFamilies[j].scientificName) {
                    curFamily = modifyFamilies[j];
                    break;
                }
            }
            if(!curFamily) {
                curFamily = new ButterflyFamily(curButterfly.commonFamilyName, curButterfly.scientificFamilyName)
                modifyFamilies.push(curFamily);
            }
            let curSubfamily = null;
            for(let k = 0; k < curFamily.subfamilyList.length; k++) {
                if(curButterfly.scientificSubfamilyName === curFamily.subfamilyList[k].scientificName) {
                    curSubfamily = curFamily.subfamilyList[k];
                    break;
                }
            }
            if(!curSubfamily) {
                curSubfamily = new ButterflySubfamily(curButterfly.commonSubfamilyName, curButterfly.scientificSubfamilyName);
                curFamily.subfamilyList.push(curSubfamily);
            }
            curSubfamily.speciesList.push(curButterfly);
        }
        setButterflyFamilies(modifyFamilies);
    }

    const addButterflySpeciesRecording = () => {
        const speciesInput = (species: Butterfly, family: string, subfamily: string) => {
            if(stateLocation == "" || species.states.includes(stateLocation)) {
                if(filter == Filter.FAMILY) {
                    if(surveyType === "pollard") {
                        return(
                            <div id={species.scientificName.replace(/\s+/g, '-') + "InputGroup"} className={"collapse " + family + "-" + subfamily + "-species input-group species-input-group m-2 w-auto"}>
                                <span id={species.scientificName.replace(/\s+/g, '-') + "Span"} className={"w-25 input-group-text"}>{species.commonName}&nbsp;<i>{species.scientificName}</i></span>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputA"} type="number" className="form-control" min={0} name={species.scientificName} data-speciesId={species.id} data-section={0} placeholder="A" defaultValue={getSightings(species.scientificName, 0)} onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputB"} type="number" className="form-control" min={0} name={species.scientificName} data-speciesId={species.id} data-section={1} placeholder="B" defaultValue={getSightings(species.scientificName, 1)} onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputC"} type="number" className="form-control" min={0} name={species.scientificName} data-speciesId={species.id} data-section={2} placeholder="C" defaultValue={getSightings(species.scientificName, 2)} onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputD"} type="number" className="form-control" min={0} name={species.scientificName} data-speciesId={species.id} data-section={3} placeholder="D" defaultValue={getSightings(species.scientificName, 3)} onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputE"} type="number" className="form-control" min={0} name={species.scientificName} data-speciesId={species.id} data-section={4} placeholder="E" defaultValue={getSightings(species.scientificName, 4)} onChange={changeSightings}></input>
                            </div>
                        );
                    } else {
                        return(
                            <div id={species.scientificName.replace(/\s+/g, '-') + "InputGroup"} className={"collapse " + family + "-" + subfamily + "-species input-group species-input-group m-2 w-auto"}>
                                <span id={species.scientificName.replace(/\s+/g, '-') + "Span"} className={"w-25 input-group-text"}>{species.commonName}&nbsp;<i>{species.scientificName}</i></span>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "Input"} type="number" className="form-control" min={0} name={species.scientificName} data-speciesId={species.id} defaultValue={getSightings(species.scientificName, 5)} onChange={changeSightings}></input>
                            </div>
                        );
                    }
                } else {
                    if(surveyType === "pollard") {
                        return(
                            <div id={species.scientificName.replace(/\s+/g, '-') + "InputGroup"} className={"input-group m-2 w-auto"}>
                                <span id={species.scientificName.replace(/\s+/g, '-') + "Span"} className={"w-25 input-group-text"}>{species.commonName}&nbsp;<i>{species.scientificName}</i></span>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputA"} type="number" className="form-control" min={0} name={species.scientificName} data-speciesId={species.id} data-section={0} placeholder="A" defaultValue={getSightings(species.scientificName, 0)} onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputB"} type="number" className="form-control" min={0} name={species.scientificName} data-speciesId={species.id} data-section={1} placeholder="B" defaultValue={getSightings(species.scientificName, 1)} onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputC"} type="number" className="form-control" min={0} name={species.scientificName} data-speciesId={species.id} data-section={2} placeholder="C" defaultValue={getSightings(species.scientificName, 2)} onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputD"} type="number" className="form-control" min={0} name={species.scientificName} data-speciesId={species.id} data-section={3} placeholder="D" defaultValue={getSightings(species.scientificName, 3)} onChange={changeSightings}></input>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "InputE"} type="number" className="form-control" min={0} name={species.scientificName} data-speciesId={species.id} data-section={4} placeholder="E" defaultValue={getSightings(species.scientificName, 4)} onChange={changeSightings}></input>
                            </div>
                        );
                    } else {
                        return(
                            <div id={species.scientificName.replace(/\s+/g, '-') + "InputGroup"} className={"input-group m-2 w-auto"}>
                                <span id={species.scientificName.replace(/\s+/g, '-') + "Span"} className={"w-25 input-group-text"}>{species.commonName}&nbsp;<i>{species.scientificName}</i></span>
                                <input id={species.scientificName.replace(/\s+/g, '-') + "Input"} type="number" className="form-control" min={0} name={species.scientificName} data-speciesId={species.id} defaultValue={getSightings(species.scientificName, 5)} onChange={changeSightings} ></input>
                            </div>
                        );
                    }
                }
            } else {
                return(null);
            }
        }
        
        const subfamilyDropdown = (subfamily: ButterflySubfamily, family: string) => {
            const speciesInputList: Array<JSX.Element> = [];

            let controlList = "";
            for(let species of subfamily.speciesList) {
                let addSpeciesInput = speciesInput(species, family, subfamily.scientificName);
                if(addSpeciesInput) { 
                    speciesInputList.push(addSpeciesInput);
                    controlList += species.scientificName.replace(/\s+/g, '-') + "InputGroup ";
                }
            }

            if(speciesInputList.length > 0) {
                let name = subfamily.scientificName.replace(/\s+/g, '-');
                return(
                    <div className={"collapse " + family + "-subfamily"}>
                        <div id={name} className={"d-grid my-2"} aria-expanded="false">
                            <button id={name + "-dropdown"} className={"subfamily-dropdown dropdown-toggle btn subfamily-dropdown rounded-4"} type="button" data-bs-toggle="collapse" data-bs-target={"." + family + "-" + name + "-species"} aria-controls={controlList}>{subfamily.commonName}&nbsp;<i>{subfamily.scientificName}</i></button>
                            {speciesInputList}
                        </div>
                    </div>
                );
            } else {
                return(null)
            }
        }

        const familyDropdown = (family: ButterflyFamily) => {
            const subfamilyDropdownList: Array<JSX.Element> = [];
            let controlList = "";
            for(let subfamily of family.subfamilyList) {
                let addSubfamilyDropdown = subfamilyDropdown(subfamily, family.scientificName);
                if(addSubfamilyDropdown) { 
                    subfamilyDropdownList.push(addSubfamilyDropdown);
                    controlList += subfamily.scientificName.replace(/\s+/g, '-') + "InputGroup "
                }
            }

            if(subfamilyDropdownList.length > 0) {
                let name = family.scientificName.replace(/\s+/g, '-');
                return(
                    <div id={name} className="d-grid mb-2">
                        <button id={name + "-dropdown"} className={"family-dropdown dropdown-toggle btn family-dropdown rounded-4"} type="button" data-bs-toggle="collapse" data-bs-target={"." + name + "-subfamily"} aria-controls={controlList} aria-expanded="false">{family.commonName}&nbsp;<i>{family.scientificName}</i></button>
                        {subfamilyDropdownList}
                    </div>
                );
            } else {
                return(null)
            }
        }
        
        if(filter == Filter.FAMILY) {
            let addedFamilies: Array<JSX.Element> = []
            for (var family of butterflyFamilies) {
                if(search == "" || (family.commonName.toLowerCase()).startsWith(search.toLowerCase())) {
                    let addFamily = familyDropdown(family);
                    if(addFamily) {
                        addedFamilies.push(addFamily);
                    }
                }
            }
            setButterflyInputs(addedFamilies);
        } else {
            let addedSpecies: Array<JSX.Element> = []
            for (let i = 0; i < butterflies.length; i++) {
                let curButterfly = butterflies[i];
                if(search == "" || ((curButterfly.commonName.toLowerCase()).startsWith(search.toLowerCase()))) {
                    let addSpecies = speciesInput(curButterfly, curButterfly.scientificFamilyName, curButterfly.scientificSubfamilyName);
                    if(addSpecies) {
                        addedSpecies.push(addSpecies);
                    }
                }
            }
            setButterflyInputs(addedSpecies);
        }
    }

    const changeSearch = (e: React.FocusEvent<HTMLInputElement>) => {
        let {name, value} = e.target;
        setSearch(value);
    }

    const changeFilter = (e: React.FocusEvent<HTMLSelectElement>) => {
        let {name, value} = e.target;
        switch(value) {
            case "0":
                setFilter(Filter.SPECIES)
                break
            case "1":
                setFilter(Filter.FAMILY)
                break
            case "2":
                setFilter(Filter.FAVORITES)
                break
            default:
                break
        } 
    }

    const changeStateLocation = (e: React.FocusEvent<HTMLSelectElement>) => {
        setStateLocation(e.target.value);
    }

    const pushLocation = (location: GeolocationPosition) => {
        setLocationsTracked(locationsTracked.concat(new SurveyLocation(secondsElapsed, location)));
    };

    const toggleTimer = () => {
        if(timerId) {
            clearTimeout(timerId);
            setTimerId(0);
        } else {
            let interval = 1000;
            let seconds = secondsElapsed;
            let start = Date.now();
            let tick = start;
            let id = setInterval(update, interval)
            setTimerId(id);
            function update() {
                var delta = Date.now() - tick;
                tick = Date.now();
                seconds += Math.floor(delta / 1000);
                setSecondsElapsed(seconds);
            }
        }
    }

    const toggleClick = (e: React.MouseEvent) => {
        toggleTimer();
        let timerButton = (e.target as HTMLElement)
        if(timerButton.classList.contains("pause")) {
            timerButton.textContent = "Resume"
            timerButton.classList = "btn btn-sm btn-outline-success mx-3 resume"
        } else {
            timerButton.textContent = "Pause"
            timerButton.classList = "btn btn-sm btn-outline-warning mx-3 pause"
        }
    }

    const changeSightings = (e: React.ChangeEvent<HTMLInputElement>) => {
        let {name, value} = e.target;
        let id = Number(e.target.dataset.speciesId);
        if(butterflySightings.get(name) == null) {
            butterflySightings.set(name, {speciesId: id, sectionSightings: [0, 0, 0, 0, 0], total: 0})
        }

        if(surveyType == "pollard") {
            let modifySightings = butterflySightings;
            let modifySpeciesSightings = modifySightings.get(name) as ButterflySightings;
            let index = Number(e.target.dataset.section);
            let prevNumSightings = modifySpeciesSightings.sectionSightings[index];
            modifySpeciesSightings.sectionSightings[index] = Number(value)
            modifySpeciesSightings.total += Number(value) - prevNumSightings;
            modifySightings.set(name, modifySpeciesSightings)
            setButterflySightings(modifySightings);
        } else {
            let modifySightings = butterflySightings;
            let modifySpeciesSightings = modifySightings.get(name) as ButterflySightings;
            modifySpeciesSightings.total = Number(value);
            modifySightings.set(name, modifySpeciesSightings)
            setButterflySightings(modifySightings);
        }
    }

    const getSightings = (species: string, index: number) => {
        if(butterflySightings.get(species) != null) {
            if(index < NUM_SECTIONS) {
                return butterflySightings.get(species)?.sectionSightings[index];
            } else {
                return butterflySightings.get(species)?.total;
            }
        } else {
            return 0;
        }
    }

    const onSubmit = () => {

    }

    useEffect(() => {
        let user = JSON.parse(localStorage.getItem("user") as string);
        let survey = JSON.parse(localStorage.getItem("survey") as string);
        if(user) {
            setUserId(user?.userId);
        } else {
            navigate("/login");
        }

        if(survey) {
            setSurveyId(survey?.id);
            setSurveyType(survey?.type);
        } else {
            navigate("/survey");
        }

        fetchButterflies();
        toggleTimer();
        navigator.geolocation.getCurrentPosition(pushLocation);
    }, [])

    useEffect(() => {
        if(butterflies.length > 0) {
            mapButterfliesToFamilies();
            addButterflySpeciesRecording(); 
        }
    }, [butterflies])

    useEffect(() => {
        setButterflyInputs([]);
        setTimeout(addButterflySpeciesRecording);
        
    }, [search, filter, stateLocation])

    useEffect (() => {
        let locationInterval = 10;
        if(secondsElapsed % locationInterval === 0) {
            navigator.geolocation.getCurrentPosition(pushLocation);
        }
    }, [secondsElapsed])

        
    return (
        <div>
            <nav id="surveyTimer" className="navbar bg-body-secondary top-bar">
                <form className="container-fluid justify-content-start">
                    <button className="btn btn-sm btn-outline-warning mx-3 pause" type="button" onClick={toggleClick}>Pause</button>
                    <p className="align-middle">{new Date(secondsElapsed * 1000).toISOString().slice(11, 19)}</p>
                    <div id={"searchInputGroup"} className={"mx-2"}>
                        <input type="text" className="mx-2" onChange={changeSearch}></input>
                        <select className="btn btn-outline-secondary dropdown-toggle" name="filterSettings" onChange={changeFilter}>
                            <option selected className="dropdown-item" value="0">filter by species</option>
                            <option className="dropdown-item" value="1">filter by family</option>
                            <option className="dropdown-item" value="2">filter by favorites</option>
                        </select>
                    </div>
                    <select id="locationInput" className="btn btn-outline-secondary dropdown-toggle" onChange={changeStateLocation}>
                            <option value="" selected>All states</option>
                            <option value="AL">Alabama</option>
                            <option value="AK">Alaska</option>
                            <option value="AZ">Arizona</option>
                            <option value="AR">Arkansas</option>
                            <option value="CA">California</option>
                            <option value="CO">Colorado</option>
                            <option value="CT">Connecticut</option>
                            <option value="DE">Delaware</option>
                            {/* <option value="DC">District Of Columbia</option>  */}
                            <option value="FL">Florida</option>
                            <option value="GA">Georgia</option>
                            <option value="HI">Hawaii</option>
                            <option value="ID">Idaho</option>
                            <option value="IL">Illinois</option>
                            <option value="IN">Indiana</option>
                            <option value="IA">Iowa</option>
                            <option value="KS">Kansas</option>
                            <option value="KY">Kentucky</option>
                            <option value="LA">Louisiana</option>
                            <option value="ME">Maine</option>
                            <option value="MD">Maryland</option>
                            <option value="MA">Massachusetts</option>
                            <option value="MI">Michigan</option>
                            <option value="MN">Minnesota</option>
                            <option value="MS">Mississippi</option>
                            <option value="MO">Missouri</option>
                            <option value="MT">Montana</option>
                            <option value="NE">Nebraska</option>
                            <option value="NV">Nevada</option>
                            <option value="NH">New Hampshire</option>
                            <option value="NJ">New Jersey</option>
                            <option value="NM">New Mexico</option>
                            <option value="NY">New York</option>
                            <option value="NC">North Carolina</option>
                            <option value="ND">North Dakota</option>
                            <option value="OH">Ohio</option>
                            <option value="OK">Oklahoma</option>
                            <option value="OR">Oregon</option>
                            <option value="PA">Pennsylvania</option>
                            <option value="RI">Rhode Island</option>
                            <option value="SC">South Carolina</option>
                            <option value="SD">South Dakota</option>
                            <option value="TN">Tennessee</option>
                            <option value="TX">Texas</option>
                            <option value="UT">Utah</option>
                            <option value="VT">Vermont</option>
                            <option value="VA">Virginia</option>
                            <option value="WA">Washington</option>
                            <option value="WV">West Virginia</option>
                            <option value="WI">Wisconsin</option>
                            <option value="WY">Wyoming</option>
                    </select>
                    <button className="btn btn-primary ms-auto" type="submit">Submit</button>
                </form>
            </nav>
            <form id="surveyRecording" className="form-group text-center m-3" noValidate>
                <div id="butterflyList" className="mb-3 text-start">
                    {butterflyInputs}
                </div>
            </form>
        </div>   
    );
};

export default SurveyRecording

