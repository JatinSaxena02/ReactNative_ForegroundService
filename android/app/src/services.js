// android/app/src/services.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import BackgroundService from 'react-native-background-actions';

export const jokeTask = async taskData => {
  const { delay, onJokeUpdate } = taskData;

  while (BackgroundService.isRunning()) {
    try {
      const res = await fetch(
        'https://official-joke-api.appspot.com/random_joke',
      );
      const data = await res.json();
      if (data && data.setup && data.punchline) {
        const fullJoke = `${data.setup} 🤣 ${data.punchline}`;
        if (onJokeUpdate) onJokeUpdate(fullJoke);
        await AsyncStorage.setItem('lastJoke', fullJoke);
      } else {
        console.warn('Unexpected error...', data);
      }
    } catch (err) {
      console.error('API Error:', err);
    }

    await new Promise(resolve => setTimeout(resolve, delay));
  }
};

export const serviceOptions = {
  taskName: 'Random Jokes',
  taskTitle: 'Joke Service Running',
  taskDesc: 'Fetching new jokes every 20s',
  taskIcon: {
    name: 'ic_launcher',
    type: 'mipmap',
  },
  color: '#1e90ff',
  parameters: {
    delay: 5000, // 5 seconds
  },
  allowExecutionInForeground: true,
};
