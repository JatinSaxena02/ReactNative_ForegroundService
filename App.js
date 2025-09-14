import React, { useEffect, useState } from 'react';
import { Text, Button, StyleSheet, View, AppState } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackgroundService from 'react-native-background-actions';
import { jokeTask, serviceOptions } from './android/app/src/services';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [joke, setJoke] = useState(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const loadJoke = async () => {
      const lastJoke = await AsyncStorage.getItem('lastJoke');
      if (lastJoke) setJoke(lastJoke);
      setRunning(BackgroundService.isRunning());
    };

    // Initial load
    loadJoke();

    const interval = setInterval(loadJoke, 3000);
    return () => {
      clearInterval(interval);
    };
  }, []);

  const startService = async () => {
    if (!BackgroundService.isRunning()) {
      await BackgroundService.start(jokeTask, {
        ...serviceOptions,
        parameters: { delay: 5000 },
      });
      setRunning(true);
    }
  };

  const stopService = async () => {
    if (BackgroundService.isRunning()) {
      await AsyncStorage.removeItem('lastJoke');
      setJoke(null);
      await BackgroundService.stop();
      setRunning(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>😂 Random Jokes</Text>
      <Text style={styles.joke}>{joke || 'Your joke will appear here...'}</Text>
      <View style={styles.buttonDiv}>
        <Button
          title={running ? 'Service Running' : 'Start Service'}
          onPress={startService}
          disabled={running}
        />
        <Button title="Stop Service" onPress={stopService} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  joke: { fontSize: 16, textAlign: 'center', marginBottom: 40 },
  buttonDiv: { gap: 5 },
});
