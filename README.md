# Plant Diary

Simple mobile app built with Expo, React Native, and TypeScript for the Mobile Development module at EPI Digital School. It keeps track of the plants in your room, their photos, where they sit, and when they need to be watered.

## Features

- List of plants with photo, name, place, and a "Needs water" indicator (plants that need water appear first)
- Filter plants by room
- Add a plant with name, place, watering interval (in days), optional care note, and a photo from the camera or library
- Form refuses empty name or empty place, and handles refused camera permission with a message
- Plant page (`src/app/plant/[id].tsx`) with details, Watered today button, watering history, Share, and Remove with confirmation
- Schedule tab showing upcoming watering dates, optional reminder notifications, and dark mode toggle
- Plants and settings saved locally with AsyncStorage (with a loading screen on start and an empty state message)

## Screenshots

| My Plants | Add a Plant | Plant Details |
| --- | --- | --- |
| <img src="screenshots/home.png" width="220" alt="My Plants" /> | <img src="screenshots/add.png" width="220" alt="Add a Plant" /> | <img src="screenshots/details.png" width="220" alt="Plant Details" /> |

## Demo video

Add your 2 to 3 minute unlisted YouTube or Google Drive demo link here: [Demo video](https://your-video-link-here)

## How to run

```bash
git clone https://github.com/frajAnwar/plant-diary.git
cd plant-diary
npm install
npx expo start
```

Scan the QR code with Expo Go on your phone, or press `w` to open it in the browser.
