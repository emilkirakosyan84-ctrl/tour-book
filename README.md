# Travel — Tour Booking

Run `npm start` and open [localhost:4200](http://localhost:4200). Use `npm run build` for a production build and `npm test -- --watch=false` for the tests.

The app implements five screens from the [Travel & Tour Booking Website Community design](https://www.figma.com/design/8D6mmt18U1YgULv4TmKHIy/Travel---Tour-Booking-Website--Community-?node-id=0-1):

- `/` — Home
- `/about` — About Us
- `/packages` — Packages Archive
- `/packages/switzerland` — Tour Information (the same screen serves other tours)
- `/login` — Login, adapted from the design’s modal because the file contains no login frame

The catalog and demo session are local Angular services. Login accepts a valid email and a sample password of at least eight characters; the session is in memory and the password is not stored. Booking and newsletter forms validate input but do not send requests or make reservations.

Photography and illustrations are from the linked Figma design. Typefaces: Poppins, Volkhov, and Yesteryear.
