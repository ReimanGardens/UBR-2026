import { BrowserRouter, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import LoginPage from './Pages/LoginPageComponent.js';
import SurveyForm from './Pages/SurveyFormComponent.tsx'
import SurveyRecording from './Pages/SurveyRecordingComponent.tsx';
import MainMenu from './Pages/MainMenuComponent.js';
import SettingsPage from './Pages/SettingsPageComponent.js';
import AdminPage from './Pages/AdminPageComponent.js';

import { useState } from 'react';

function App() {

  const [surveyId, setSurveyId] = useState(-1);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/menu" element={<MainMenu />} />
        <Route path="/survey" element={<SurveyForm />}/>
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/survey" element={<SurveyForm />} />
        <Route path="/recording" element={<SurveyRecording />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </BrowserRouter>
  );
}


export default App;
