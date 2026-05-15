import React, { useState } from 'react';
import { storage } from '../services/storage';
import './OnboardingModal.css';

const STEPS = [
  {
    icon: '⚡',
    title: 'Welcome to Nexus!',
    description: 'Your premium task management experience. Built with the MERN stack and designed for maximum productivity.',
    tips: [
      'Create, organize, and track tasks effortlessly',
      'Multiple views: List, Kanban, and Calendar',
      'Focus mode with Pomodoro timer',
      'Works offline with local storage sync',
    ],
  },
  {
    icon: '🚀',
    title: 'Powerful Features',
    description: 'Everything you need to stay productive and organized.',
    tips: [
      '📋 Kanban board with drag-and-drop',
      '📅 Calendar view with due date tracking',
      '📊 Analytics dashboard with charts',
      '💬 Comments & activity logging',
      '📑 Task templates for recurring work',
      '🎯 Focus mode with Pomodoro timer',
    ],
  },
  {
    icon: '⌨️',
    title: 'Keyboard Shortcuts',
    description: 'Work faster with these handy shortcuts.',
    tips: [
      '⌘K — Search tasks',
      '⌘N — New task',
      '⌘/ — Show all shortcuts',
      'Esc — Close modals',
      'Drag & drop to reorder or move between columns',
    ],
  },
];

function OnboardingModal({ onComplete }) {
  const [step, setStep] = useState(0);
  const [dontShow, setDontShow] = useState(false);

  const currentStep = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      storage.setOnboarded(true);
      onComplete();
    } else {
      setStep(step + 1);
    }
  };

  const handleSkip = () => {
    storage.setOnboarded(true);
    onComplete();
  };

  return (
    <div className="onboarding-overlay">
      <div className="onboarding-modal">
        <div className="onboarding-progress">
          {STEPS.map((_, i) => (
            <div key={i} className={`onboarding-dot ${i === step ? 'active' : i < step ? 'done' : ''}`} />
          ))}
        </div>

        <div className="onboarding-icon">{currentStep.icon}</div>
        <h2 className="onboarding-title">{currentStep.title}</h2>
        <p className="onboarding-desc">{currentStep.description}</p>

        <div className="onboarding-tips">
          {currentStep.tips.map((tip, i) => (
            <div key={i} className="onboarding-tip" style={{ animationDelay: `${i * 80}ms` }}>
              {tip}
            </div>
          ))}
        </div>

        <div className="onboarding-actions">
          <button className="onboarding-skip" onClick={handleSkip}>
            Skip
          </button>
          <button className="onboarding-next" onClick={handleNext}>
            {isLast ? "Let's Go! 🚀" : 'Next →'}
          </button>
        </div>

        <label className="onboarding-dontshow">
          <input
            type="checkbox"
            checked={dontShow}
            onChange={(e) => setDontShow(e.target.checked)}
          />
          Don't show this again
        </label>
      </div>
    </div>
  );
}

export default OnboardingModal;
