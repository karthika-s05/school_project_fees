const myPromises = new Promise((resolve, reject) => {
  const error1 = false;
  const error2 = true;

  if (!error1 || !error2) {
    resolve("Super");
  } else {
    reject("Learn more");
  }
});
console.log(myPromises)


