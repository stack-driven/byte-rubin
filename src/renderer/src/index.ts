import './styles.css';

const supportedAnimations = [
    'idle',
    'talking',
    'smile',
    'eat',
    'vibing',
    'surfing',
    'tee-drinking',
    'snoozing',
];

const characterElement = document.querySelector('.character') as HTMLElement;

export function setAnimation(name: string): boolean {
    if (!characterElement) {
        console.error("Character element not found.");
        return false;
    }

    let animationName = name;
    if (name === 'random') {
        const nonRandomAnimations = supportedAnimations.filter(anim => anim !== 'talking' && anim !== 'random');
        animationName = nonRandomAnimations[Math.floor(Math.random() * nonRandomAnimations.length)];
    }

    if (!supportedAnimations.includes(animationName)) {
        console.warn(`Animation "${name}" is not supported.`);
        return false;
    }

    // Remove all existing animation classes
    characterElement.className = 'character';

    // Add the new animation class
    characterElement.classList.add(`character--${animationName}`);
    return true;
}

// Set initial animation to idle when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    setAnimation('idle');
});
