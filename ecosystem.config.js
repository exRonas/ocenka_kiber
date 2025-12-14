module.exports = {
  apps : [{
    name   : "ocenka",
    script : "./server/server.js",
    env: {
      NODE_ENV: "production",
      PORT: 3001,
      HOST: "0.0.0.0"
    }
  }]
}
