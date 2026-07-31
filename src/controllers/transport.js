const transport = require("../models/transport");

module.exports = {
  gettransport: async (req, res) => {
    const id = req.body.id;
    const administrationId = req.user.administrationId;
    try {
      console.log(id, administrationId);
      if (!administrationId) {
        throw "Missing Credential";
      } else {
        await transport.gettransport(id, administrationId, (err, transport) => {
          if (err) {
            res.send({
              status: "Error",
              message: "transport list not retrived",
              data: err,
            });
          } else {
            data = {
              status: "success",
              message: "transport list retrived success",
              data: transport[0],
            };
            res.status(200).send(data);
          }
        });
      }
    } catch (error) {
      res.send(error);
    }
  },
  createtransport: async (req, res) => {
    const {
      id,
      driverName,
      busNo,
      driverPhoneNo,
      busRegNo,
      busRoute,
      busTiming,
    } = req.body;
    const administrationId = req.user.administrationId;
    try {
      if (!driverName || !busNo || !driverPhoneNo) {
        throw "Missing Credential";
      } else {
        await transport.createtransport(
          id,
          driverName,
          busNo,
          driverPhoneNo,
          busRegNo,
          busRoute,
          busTiming,
          administrationId,
          (err, transport) => {
            if (err) {
              console.log(err);
              res.send({
                status: "Error",
                message: `transport list not created`,
                data: err,
              });
            } else {
              data = {
                status: "Success",
                message: `transport created success`,
              };
              res.send(data);
            }
          }
        );
      }
    } catch (error) {
      res.send(error);
    }
  },
  deletetransport: async (req, res) => {
    const id = req.params.id;
    const administrationId = req.user.administrationId;
    try {
      if (!id && !administrationId) {
        throw "Missing Credential";
      } else {
        await transport.deletetransport(
          id,
          administrationId,
          (err, transport) => {
            console.log(transport);
            if (err) {
              res.send({
                status: "Error",
                message: "transport list not deleted",
                data: err,
              });
            } else {
              data = {
                status: "success",
                message: "transport deleted success",
              };
              res.send(data);
            }
          }
        );
      }
    } catch (error) {
      res.send(error);
    }
  },
};
