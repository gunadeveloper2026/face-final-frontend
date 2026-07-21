import React from 'react';

export default function PageBackground() {
  return (
    <div className="page-bg" aria-hidden="true">
      <div className="page-bg__mesh" />
      <div className="page-bg__grid" />
      <div className="page-bg__orb page-bg__orb--cyan" />
      <div className="page-bg__orb page-bg__orb--violet" />
      <div className="page-bg__orb page-bg__orb--emerald" />
      <div className="page-bg__scan" />
    </div>
  );
}
