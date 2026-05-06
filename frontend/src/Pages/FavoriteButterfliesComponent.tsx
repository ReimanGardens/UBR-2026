import "../App.css";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import React, { JSX, useEffect, useState } from "react";

import Butterfly from "../Classes/Butterfly.tsx"
import ButterflyFamily from "../Classes/ButterflyFamily.tsx";
import ButterflySubfamily from "../Classes/ButterflySubfamily.tsx";
import { useLocation, useNavigate } from "react-router-dom";

enum Filter {
    SPECIES_COMMON = 0,
    SPECIES_SCIENTIFIC = 1,
    FAMILY_COMMON = 2,
    FAMILY_SCIENTIFIC = 3,
    FAVORITES_COMMON = 4,
    FAVORITES_SCIENTIFIC = 5
}

const FavoriteButterflies = () => {
    const [userId, setUserId] = useState<number>();

    const navigate = useNavigate();

    const [butterflies, setButterflies] = useState<Array<Butterfly>>([]);
    const [butterflyFamilies, setButterflyFamilies] = useState<Array<ButterflyFamily>>([]);

    const [prevFavoriteButterflies, setPrevFavoriteButterflies] = useState<Map<number, boolean>>(new Map<number, boolean>());
    const [favoriteButterflies, setFavoriteButterflies] = useState<Map<number, boolean>>(new Map<number, boolean>());
    const [addFavorites, setAddFavorites] = useState<Array<number>>([]);
    const [removeFavorites, setRemoveFavorites] = useState<Array<number>>([]);

    const [filter, setFilter] = useState<Filter>(Filter.SPECIES_COMMON);
    const [search, setSearch] = useState("");
    const [stateLocation, setStateLocation] = useState("");

    const [butterflyInputs, setButterflyInputs] = useState<Array<JSX.Element>>([]);

    const fetchButterflies = (userId: number) => {
        fetch(`api/butterflies`)
            .then((response) => response.json())
            .then((data) => {
                let addedButterflies: Array<Butterfly> = [];
                let favorites: Map<number, boolean> = new Map<number, boolean>(); 
                let dataLen = data.length;
                for(let i = 0; i < dataLen; i++) {
                    addedButterflies.push(new Butterfly(data[i].id, data[i].commonName, data[i].scientificName, data[i].commonFamilyName, data[i].scientificFamilyName, data[i].commonSubfamilyName, data[i].scientificSubfamilyName, data[i].states));
                    favorites.set(data[i].id, false);
                }
                setButterflies(addedButterflies);
                fetchFavorites(favorites, userId);
            })
            .catch((error) => {
                console.error("Error fetching butterflies:", error);
                alert("Error fetching butterflies: " + error.message); // Display alert if there's an error
            });
    }

    const fetchFavorites = (favoritesMap: Map<number, boolean>, userId: number) => {
        fetch(`api/butterflies/favorites/${userId}`)
            .then((response) => response.json())
            .then((data) => {
                let favorites: Map<number, boolean> = new Map(favoritesMap);
                let dataLen = data.length;
                for(let i = 0; i < dataLen; i++) {
                    favorites.set(data[i].butterfly.id, true);
                }
                setFavoriteButterflies(favorites);
                setPrevFavoriteButterflies(favorites);
            })
            .catch((error) => {
                console.error("Error fetching favorite butterflies:", error);
                alert("Error fetching favorite butterflies: " + error.message); // Display alert if there's an error
            });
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

    const addButterflySpeciesFavorite = () => {
        const speciesInput = (species: Butterfly, family: string, subfamily: string) => {
            const favoriteButton = (id: number) => {
                if(favoriteButterflies.get(id) == false) {
                    return <button className="btn btn-favorite" onClick={(e) => toggleFavoriteButterfly(e, id)}>Favorite</button>
                } else {
                    return <button className="btn btn-secondary" onClick={(e) => toggleFavoriteButterfly(e, id)}>Unfavorite</button>
                }
            }
            
            let label;
            let text;
            let favButton = favoriteButton(species.id);
            if(species.scientificName == "Unknown") {
                if(species.scientificSubfamilyName == "Unknown") {
                    label = "Unknown" + species.scientificFamilyName.replace(/\s+/g, '-');
                    text = species.scientificFamilyName;
                } else {
                    label = "Unknown" + species.scientificSubfamilyName.replace(/\s+/g, '-');
                    text = species.scientificSubfamilyName;
                }
                
            } else {
                label = species.scientificName.replace(/\s+/g, '-');
                text = species.scientificName;
            }

            if(stateLocation == "" || species.states.includes(stateLocation)) {
                if(filter == Filter.FAMILY_COMMON || filter == Filter.FAMILY_SCIENTIFIC) {
                    return(
                        <div id={label + "Card"} className={"collapse " + family + "-" + subfamily + "-species species-card text-center card"}>
                            <div className="card-body">
                                <div className="row">
                                    <div className="card-title">{species.commonName}</div>
                                    <div className="card-subtitle"><i>{text}</i></div>
                                    {favButton}
                                </div>
                            </div>
                        </div>
                    );
                } else {
                    return(
                        <div id={label + "Card"} className={"text-center card"}>
                            <div className="card-body">
                                <div className="row">
                                    <div className="card-title">{species.commonName}</div>
                                    <div className="card-subtitle"><i>{text}</i></div>
                                    {favButton}
                                </div>
                            </div>
                        </div>
                    );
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
                    controlList += species.scientificName.replace(/\s+/g, '-') + "Card ";
                }
            }

            if(speciesInputList.length > 0) {
                let name = subfamily.scientificName.replace(/\s+/g, '-');
                return(
                    <div className={"collapse " + family + "-subfamily container-fluid"}>
                        <div id={name} className={"d-grid my-1"} aria-expanded="false">
                            <button id={name + "-dropdown"} className={"subfamily-dropdown dropdown-toggle btn subfamily-dropdown rounded-4"} type="button" data-bs-toggle="collapse" data-bs-target={"." + family + "-" + name + "-species"} aria-controls={controlList}>{subfamily.commonName}&nbsp;<i>{subfamily.scientificName}</i></button>
                            <div className="g-1 row row-cols-xxl-4 row-cols-md-3 row-cols-2">
                                {speciesInputList}
                            </div>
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
                    <div id={name} className="d-grid mb-2 container-fluid">
                        <button id={name + "-dropdown"} className={"family-dropdown dropdown-toggle btn family-dropdown rounded-4"} type="button" data-bs-toggle="collapse" data-bs-target={"." + name + "-subfamily"} aria-controls={controlList} aria-expanded="false">{family.commonName}&nbsp;<i>{family.scientificName}</i></button>
                        {subfamilyDropdownList}
                    </div>
                );
            } else {
                return(null)
            }
        }

        switch(filter) {
            case (Filter.FAMILY_COMMON): {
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
                break;
            }
            case (Filter.FAMILY_SCIENTIFIC): {
                let addedFamilies: Array<JSX.Element> = []
                for (var family of butterflyFamilies) {
                    if(search == "" || (family.scientificName.toLowerCase()).startsWith(search.toLowerCase())) {
                        let addFamily = familyDropdown(family);
                        if(addFamily) {
                            addedFamilies.push(addFamily);
                        }
                    }
                }   
                setButterflyInputs(addedFamilies);
                break;
            }   
            case (Filter.SPECIES_COMMON): { 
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
                setButterflyInputs([<div className="g-1 row row-cols-xxl-4 row-cols-md-3 row-cols-2">{addedSpecies}</div>]);
                break;
            }
            case (Filter.SPECIES_SCIENTIFIC): {
                let addedSpecies: Array<JSX.Element> = []
                for (let i = 0; i < butterflies.length; i++) {
                    let curButterfly = butterflies[i];
                    if(search == "" || ((curButterfly.scientificName.toLowerCase()).startsWith(search.toLowerCase()))) {
                        let addSpecies = speciesInput(curButterfly, curButterfly.scientificFamilyName, curButterfly.scientificSubfamilyName);
                        if(addSpecies) {
                            addedSpecies.push(addSpecies);
                        }
                    }
                }
                setButterflyInputs([<div className="g-1 row row-cols-xxl-4 row-cols-md-3 row-cols-2">{addedSpecies}</div>]);
                break;
            }
            case (Filter.FAVORITES_COMMON): {
                let addedSpecies: Array<JSX.Element> = []
                for (let i = 0; i < butterflies.length; i++) {
                    let curButterfly = butterflies[i];
                    if((search == "" || ((curButterfly.commonName.toLowerCase()).startsWith(search.toLowerCase()))) && favoriteButterflies.get(butterflies[i].id)) {
                        let addSpecies = speciesInput(curButterfly, curButterfly.scientificFamilyName, curButterfly.scientificSubfamilyName);
                        if(addSpecies) {
                            addedSpecies.push(addSpecies);
                        }
                    }
                }
                setButterflyInputs([<div className="g-1 row row-cols-xxl-4 row-cols-md-3 row-cols-2">{addedSpecies}</div>]);
                break;
            }
            case (Filter.FAVORITES_SCIENTIFIC): {
                let addedSpecies: Array<JSX.Element> = []
                for (let i = 0; i < butterflies.length; i++) {
                    let curButterfly = butterflies[i];
                    if((search == "" || ((curButterfly.scientificName.toLowerCase()).startsWith(search.toLowerCase()))) && favoriteButterflies.get(butterflies[i].id)) {
                        let addSpecies = speciesInput(curButterfly, curButterfly.scientificFamilyName, curButterfly.scientificSubfamilyName);
                        if(addSpecies) {
                            addedSpecies.push(addSpecies);
                        }
                    }
                }
                setButterflyInputs([<div className="g-1 row row-cols-xxl-4 row-cols-md-3 row-cols-2">{addedSpecies}</div>]);
                break;
            }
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
                setFilter(Filter.SPECIES_COMMON);
                break;
            case "1":
                setFilter(Filter.SPECIES_SCIENTIFIC);
                break;
            case "2":
                setFilter(Filter.FAMILY_COMMON);
                break;
            case "3":
               setFilter(Filter.FAMILY_SCIENTIFIC);
                break;
            case "4":
                setFilter(Filter.FAVORITES_COMMON);
                break;
            case "5":
                setFilter(Filter.FAVORITES_SCIENTIFIC);
                break;
            default:
                break;
        } 
    }

    const changeStateLocation = (e: React.FocusEvent<HTMLSelectElement>) => {
        setStateLocation(e.target.value);
    }

    const toggleFavoriteButterfly = (e: React.MouseEvent<HTMLButtonElement>, id: number) => {
        e.preventDefault();

        const newFavorites = new Map(favoriteButterflies);
        const isFavorited = newFavorites.get(id);

        if(isFavorited) {
            // Remove from favorites
            newFavorites.set(id, false);
            setRemoveFavorites(prev => [...prev, id]);
            setAddFavorites(prev => prev.filter(fav => fav !== id));
        } else {
            // Add to favorites
            newFavorites.set(id, true);
            setAddFavorites(prev => [...prev, id]);
            setRemoveFavorites(prev => prev.filter(rem => rem !== id));
        }

        setFavoriteButterflies(newFavorites);
        return newFavorites;
    }

    const onSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        for(let i = 0; i < addFavorites.length; i++) {
            if(!prevFavoriteButterflies.get(addFavorites[i])) {
                fetch(`api/butterflies/favorites?userId=${userId}&butterflyId=${addFavorites[i]}`, {
                method: "POST",
                headers: {
                    "Accept": "application/x-www-form-urlencoded",
                    "Content-Type": "application/x-www-form-urlencoded"
                }
                })
                .then(response => {
                    if(response.status != 201 && response.status != 406) {
                        throw new Error(`POST response was not ok. \n Status:${response.status}`);
                    }
                    return response;
                })
                .catch(error => {
                    console.error('Error adding favorite butterfly:', error);
                    alert('Error adding favorite butterfly:'+error.message); // Display alert if there's an error
                });
            }
        }

        for(let i = 0; i < removeFavorites.length; i++) {
            if(prevFavoriteButterflies.get(removeFavorites[i])) {
                fetch(`api/butterflies/favorites?userId=${userId}&butterflyId=${removeFavorites[i]}`, {
                method: "DELETE",
                headers: {
                    "Accept": "application/x-www-form-urlencoded",
                    "Content-Type": "application/x-www-form-urlencoded"
                }
                })
                .then(response => {
                    if (response.status !== 204) {
                        throw new Error(`DELETE response was not ok. \n Status:${response.status}.`);
                    }
                    return response;
                })
                .catch(error => {
                    console.error('Error removing favorite butterfly:', error);
                    alert('Error removing favorite butterfly:'+error.message); // Display alert if there's an error
                });
            }
        }

        navigate("/menu");
    }

    useEffect(() => {
        let user = JSON.parse(localStorage.getItem("user") as string);
    
        if(user) {
            setUserId(user?.userId);
            fetchButterflies(user?.userId);
        } else {
            navigate("/");
        }
    
        
     }, [])

    useEffect(() => {
        if(butterflies.length > 0) {
            mapButterfliesToFamilies();
            addButterflySpeciesFavorite(); 
        }
    }, [butterflies])

    useEffect(() => {
        setButterflyInputs([]);
        setTimeout(addButterflySpeciesFavorite); 
    }, [search, filter, stateLocation, favoriteButterflies])

    useEffect(() => {

    })

    return (
        <div>
            <nav id="navbar" className="navbar bg-body-secondary top-bar">
                <form className="container-fluid justify-content-start" onSubmit={onSubmit}>
                    <div id="searchInputGroup" className="mx-2">
                        <input type="text" className="mx-2" onChange={changeSearch}></input>
                        <select className="btn btn-outline-secondary dropdown-toggle" name="filterSettings" onChange={changeFilter}>
                            <option selected className="dropdown-item" value="0">filter by species (common)</option>
                            <option className="dropdown-item" value="1">filter by species (scientific)</option>
                            <option className="dropdown-item" value="2">filter by family (common)</option>
                            <option className="dropdown-item" value="3">filter by family (scientific)</option>
                            <option className="dropdown-item" value="4">filter by favorites (common)</option>
                            <option className="dropdown-item" value="5">filter by favorites (scientific)</option>
                        </select>
                    </div>
                    <select id="locationInput" className="btn btn-outline-secondary dropdown-toggle" value={stateLocation} onChange={changeStateLocation}>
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
                    <button className="btn btn-primary ms-auto" type="submit">Save</button>
                </form>
            </nav>
            <form id="surveyRecording" className="form-group text-center m-3" noValidate>
                <div id="butterflyList" className="mb-3 text-start">
                    {butterflyInputs}
                </div>
            </form>
        </div>   
    );
}

export default FavoriteButterflies;