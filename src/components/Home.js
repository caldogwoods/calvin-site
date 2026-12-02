import React from 'react';
import logo from '../assets/calvin-hobbes.jpg';
import styles from './styles/Home.module.css';

export default function Home() {
  return (
    <div className={styles.home}>
      <header className={styles.header}>
        <img src={logo} alt="calvin and hobbes" />
        <p>A personal site by Calvin Woods.</p>
      </header>
    </div>
  );
}
