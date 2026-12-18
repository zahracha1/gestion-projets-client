//import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { MdOutlineTask } from "react-icons/md";
import { TbReportAnalytics } from "react-icons/tb";
import { GoProjectRoadmap } from "react-icons/go";
import { MdOutlineLockPerson } from "react-icons/md";
export default function Home() {
  const { user } = useSelector((state) => state.auth);

  return (
    <div className="home-page">
      <div className="hero">
        <h1> Gestion de Projets & Équipes</h1>
        <p className="hero-subtitle">
          Pilotez vos projets, coordonnez vos équipes et suivez l'avancement en temps réel.
        </p>
        {user ? (
          <div className="hero-actions">
            <Link to="/projects" className="btn btn-primary btn-lg">Voir mes projets</Link>
            <Link to="/tasks" className="btn btn-outline btn-lg">Mes tâches</Link>
          </div>
        ) : (
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary btn-lg">Commencer</Link>
            <Link to="/login" className="btn btn-outline btn-lg">Se connecter</Link>
          </div>
        )}
      </div>

      <div className="features-grid">
        <div className="feature-card">
          <span className="feature-icon"><GoProjectRoadmap /></span>
          <h3>Projets</h3>
          <p>Créez et gérez vos projets avec des équipes multidisciplinaires.</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon"><MdOutlineTask /></span>
          <h3>Tâches</h3>
          <p>Assignez des tâches avec priorités et suivez leur avancement.</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon"><TbReportAnalytics /></span>
          <h3>Rapports</h3>
          <p>Rédigez des rapports d'avancement avec pourcentage de progression.</p>
        </div>
        <div className="feature-card">
          <span className="feature-icon"><MdOutlineLockPerson /></span>
          <h3>Sécurisé JWT</h3>
          <p>Authentification avec gestion des rôles Admin et User.</p>
        </div>
      </div>
    </div>
  );
}