<?php
// HerTech booking endpoint settings. Not served to the public (see .htaccess).
return [
    // MUST be changed before launch: the inbox that receives new bookings.
    // `npm run check:launch` fails while this still contains example.com.
    'to' => 'bookings@example.com',

    // Mail is sent from <from_local>@<this site's own domain>.
    'from_local' => 'bookings',

    'subject_prefix' => 'New HerTech booking',

    // Folder for bookings.csv and the rate-limit file.
    // Leave '' to choose automatically: "hertech-bookings" above the web root if
    // it can be written, otherwise api/data (which is locked by its .htaccess).
    'log_dir' => '',

    // Keep in sync with `issues` and `times` in src/config.js (id => label).
    // tests/unit/api-config.test.js fails if they drift apart.
    'allowed_issues' => [
        'screen' => 'Cracked screen',
        'backglass' => 'Back glass',
        'battery' => 'Battery',
        'port' => 'Charging port',
        'water' => 'Water damage',
        'camera' => 'Camera',
        'audio' => 'Speaker or mic',
        'software' => 'Software problem',
        'other' => 'Something else',
    ],
    'allowed_times' => [
        'morning' => 'Morning',
        'midday' => 'Midday',
        'afternoon' => 'Afternoon',
    ],
];
