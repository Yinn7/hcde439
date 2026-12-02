// Set the baud rate to match the Arduino.
const BAUD_RATE = 9600;

// Declare the serial port.
let port;

// Declare the connection button.
let connectBtn;

// Declare the restart button.
let restartBtn;

// Set the initial horizontal position of the claw.
let clawX = 200;

// Set the initial joystick button state to released.
let buttonState = 1;

// Store the previous button state.
let previousButtonState = 1;

// Track whether the first toy is caught.
let caught1 = false;

// Track whether the second toy is caught.
let caught2 = false;

// Track whether the third toy is caught.
let caught3 = false;

// Set the initial score.
let score = 0;

// Set the initial instruction message.
let message = "Move the joystick and press to grab!";


// Run the setup function once.
function setup() {
  // Create a 400 by 400 pixel canvas.
  createCanvas(400, 400);

  // Create a serial port object.
  port = createSerial();

  // Create the connection button.
  connectBtn = createButton("Connect Arduino");

  // Call the connection function when clicked.
  connectBtn.mousePressed(connectArduino);

  // Create the restart button.
  restartBtn = createButton("Restart");

  // Call the restart function when clicked.
  restartBtn.mousePressed(restartGame);

  // Align text to the center horizontally.
  textAlign(CENTER);
}


// Run the draw function repeatedly.
function draw() {
  // Set the background color.
  background(255, 240, 230);

  // Check whether Arduino is connected.
  if (port.opened()) {
    // Read serial data until a newline.
    let str = port.readUntil("\n");

    // Check whether new data is received.
    if (str.length > 0) {
      // Separate the two incoming values.
      let arr = str.trim().split(",");

      // Check whether both values are available.
      if (arr.length === 2) {
        // Map the joystick reading to the target position.
        let targetX = map(Number(arr[0]), 0, 1023, 30, 370);

        // Move the claw gradually toward the target position.
        clawX = lerp(clawX, targetX, 0.1);

        // Read the joystick button state.
        buttonState = Number(arr[1]);

        // Check whether the button has just been pressed.
        if (buttonState === 0 && previousButtonState === 1) {
          // Attempt to catch a toy.
          catchToy();
        }

        // Save the current button state for the next reading.
        previousButtonState = buttonState;
      }
    }
  }

  // Draw the game title.
  textSize(24);

  // Set the title color.
  fill(100, 60, 80);

  // Disable the text outline.
  noStroke();

  // Display the game title.
  text("Prize Claw", 200, 35);

  // Set the score text size.
  textSize(16);

  // Display the current score.
  text("Score: " + score + "/3", 200, 60);

  // Draw the machine frame.
  stroke(200, 150, 170);

  // Set the frame thickness.
  strokeWeight(4);

  // Set the machine background color.
  fill(255, 250, 245);

  // Draw the machine body.
  rect(10, 80, 380, 260, 10);

  // Set the claw color.
  stroke(100);

  // Set the claw line thickness.
  strokeWeight(3);

  // Draw the horizontal rail.
  line(20, 100, 380, 100);

  // Draw the vertical claw cable.
  line(clawX, 100, clawX, 150);

  // Draw the left claw arm.
  line(clawX, 150, clawX - 20, 170);

  // Draw the left claw tip.
  line(clawX - 20, 170, clawX - 10, 185);

  // Draw the right claw arm.
  line(clawX, 150, clawX + 20, 170);

  // Draw the right claw tip.
  line(clawX + 20, 170, clawX + 10, 185);

  // Disable outlines for the toys.
  noStroke();

  // Set the toy size.
  textSize(45);

  // Draw the first toy if it has not been caught.
  if (caught1 === false) {
    // Display the teddy bear.
    text("🧸", 80, 300);
  }

  // Draw the second toy if it has not been caught.
  if (caught2 === false) {
    // Display the cat.
    text("🐱", 200, 300);
  }

  // Draw the third toy if it has not been caught.
  if (caught3 === false) {
    // Display the rabbit.
    text("🐰", 320, 300);
  }

  // Set the message color.
  fill(100, 60, 80);

  // Set the message size.
  textSize(14);

  // Display the game message.
  text(message, 200, 370);
}


// Check whether a toy is caught.
function catchToy() {
  // Check the distance between the claw and the first toy.
  if (abs(clawX - 80) < 25 && caught1 === false) {
    // Mark the first toy as caught.
    caught1 = true;

    // Run the success function.
    success();
  }

  // Check the distance between the claw and the second toy.
  else if (abs(clawX - 200) < 25 && caught2 === false) {
    // Mark the second toy as caught.
    caught2 = true;

    // Run the success function.
    success();
  }

  // Check the distance between the claw and the third toy.
  else if (abs(clawX - 320) < 25 && caught3 === false) {
    // Mark the third toy as caught.
    caught3 = true;

    // Run the success function.
    success();
  }

  // Handle an unsuccessful attempt.
  else {
    // Display the failure message.
    message = "Missed! Try again.";
  }
}


// Run this function when a toy is caught.
function success() {
  // Increase the score by one.
  score = score + 1;

  // Display a success message.
  message = "You caught a toy!";

  // Send the success command to Arduino.
  port.write("1");

  // Check whether all three toys are caught.
  if (score === 3) {
    // Display the winning message.
    message = "You win! All toys collected!";
  }
}


// Reset the game when the restart button is clicked.
function restartGame() {
  // Restore the first toy.
  caught1 = false;

  // Restore the second toy.
  caught2 = false;

  // Restore the third toy.
  caught3 = false;

  // Reset the score.
  score = 0;

  // Restore the initial message.
  message = "Move the joystick and press to grab!";

  // Check whether Arduino is connected.
  if (port.opened()) {
    // Send the restart command to Arduino.
    port.write("0");
  }
}


// Connect or disconnect the Arduino.
function connectArduino() {
  // Check whether the serial port is open.
  if (port.opened()) {
    // Close the serial connection.
    port.close();

    // Update the button label.
    connectBtn.html("Connect Arduino");
  }

  // Open the port if it is not connected.
  else {
    // Open a serial port at 9600 baud.
    port.open(BAUD_RATE);
  }
}