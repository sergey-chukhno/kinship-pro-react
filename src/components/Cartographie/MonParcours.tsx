import React from 'react';
import './Cartographie.css';

/**
 * Écran 1 — Mon parcours (P5.1) — stub jusqu’à la vague C (après GO écran 2).
 */
const MonParcours: React.FC = () => {
  return (
    <div className="carto-mon-parcours carto-mon-parcours-stub">
      <p className="carto-lead">
        Année par année, ce que vous avez accompli. Sélectionnez ce qui compte le plus pour vous.
      </p>
      <p className="carto-stub-note">
        Les radars par série et le filtre par année arriveront après validation de Mes compétences.
      </p>
    </div>
  );
};

export default MonParcours;
