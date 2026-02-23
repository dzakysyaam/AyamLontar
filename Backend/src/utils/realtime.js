let io = null;

function setIO(serverIO) {
  io = serverIO;
}

function emit(event, payload) {
  if (!io) return;
  io.emit(event, payload);
}

module.exports = { setIO, emit };
