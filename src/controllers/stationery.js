const stationery = require("../models/stationery");

module.exports = {
  getstationery: async (req, res) => {
    const { id, classId, sectionId } = req.body;
    const administrationId = req.user.administrationId;
    try {
      if (!classId || !sectionId || !administrationId) {
        throw "Missing Credential";
      } else {
        stationery.getstationery(
          id,
          classId,
          sectionId,
          administrationId,
          (err, stationery) => {
            if (err) {
              return res.send({
                status: "Error",
                message: "stationery list not retrieved",
                data: err,
              });
            }

            return res.send({
              status: "success",
              message: "stationery list retrieved successfully",
              data: stationery[0],
            });
          }
        );
      }
    } catch (error) {
      res.send(error);
    }
  },
  createstationery: async (req, res) => {
    try {
      const { product, total, classId, sectionId } = req.body;
      const administrationId = req.user.administrationId;

      if (!product || !total || !classId || !sectionId || !administrationId) {
        return res.status(400).send({
          status: "Error",
          message: "Missing required fields.",
        });
      }

      stationery.createstationery(
        product,
        total,
        classId,
        sectionId,
        administrationId,
        (err, result) => {
          if (err) {
            console.error(err);

            return res.status(500).send({
              status: "Error",
              message: "Stationery creation failed.",
              data: err,
            });
          }

          return res.send({
            status: "Success",
            message: result.message,
            data: result.data,
          });
        }
      );
    } catch (error) {
      console.error(error);

      return res.status(500).send({
        status: "Error",
        message: error.message || "Internal Server Error",
      });
    }
  },
  deletestationery: async (req, res) => {
    const id = req.body.id;
    const administrationId = req.user.administrationId;
    try {
      if (!id && !administrationId) {
        throw "Missing Credential";
      } else {
        await stationery.deletestationery(
          id,
          administrationId,
          (err, stationery) => {
            if (err) {
              res.send({
                status: "Error",
                message: "stationery list not deleted",
                data: err,
              });
            } else {
              data = {
                status: "success",
                message: "stationery deleted success",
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
  updatestationery: async (req, res) => {
    const { id, product, total, classId, sectionId } = req.body;
    const administrationId = req.user.administrationId;
    try {
      if (!classId || !sectionId || !administrationId) {
        throw "Missing Credential";
      } else {
        await stationery.updatestationery(
          id,
          product,
          total,
          classId,
          sectionId,
          administrationId,
          (err, stationery) => {
            if (err) {
              res.send({
                status: "Error",
                message: `stationery list not updated`,
                data: err,
              });
            } else {
              data = {
                status: "Success",
                message: `stationery updated success`,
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
  getStudentstationery: async (req, res) => {
    const { role, administrationId } = req.user;
    const { userName, classId, sectionId } =
      role === "Student" ? req.user : req.body;
    try {
      if (!classId || !sectionId || !administrationId) {
        throw "Missing Credential";
      } else {
        await stationery.getStudentstationery(
          userName,
          classId,
          sectionId,
          administrationId,
          (err, stationery) => {
            if (err) {
              res.send({
                status: "Error",
                message: "get Student stationery list not retrived",
                data: err,
              });
            } else {
              if (userName === "0") {
                data = {
                  status: "success",
                  message: "get Student stationery list retrived success",
                  data: stationery[0],
                };
              } else {
                data = {
                  status: "success",
                  message: "get Student stationery list retrived success",
                  data: stationery[1].concat(stationery[0]),
                };
              }

              res.send(data);
            }
          }
        );
      }
    } catch (error) {
      res.send(error);
    }
  },
  updatestationeryDetails: async (req, res) => {
    let { studentId, product, total, issue } = req.body;
    const administrationId = req.user.administrationId;
    const pending = total - issue;
    try {
      if (!studentId || !product || !administrationId) {
        throw "Missing Credential";
      } else {
        await stationery.updatestationeryDetails(
          studentId,
          product,
          total,
          issue,
          pending,
          administrationId,
          (err, stationery) => {
            if (err) {
              res.send({
                status: "Error",
                message: `stationery list not updated`,
                data: err,
              });
            } else {
              data = {
                status: "Success",
                message: `stationery updated success`,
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
  deleteStudentStationery: async (req, res) => {
    const product = req.body.product;
    const classId = req.body.classId;
    const sectionId = req.body.sectionId;
    const administrationId = req.user.administrationId;
    try {
      if (!product || !classId || !sectionId || !administrationId) {
        throw "Missing Credential";
      } else {
        await stationery.deleteStudentStationery(
          product,
          classId,
          sectionId,
          administrationId,
          (err, stationery) => {
            if (err) {
              res.send({
                status: "Error",
                message: "stationery list not deleted",
                data: err,
              });
            } else {
              data = {
                status: "success",
                message: "stationery deleted success",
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
