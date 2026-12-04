//handles reading and writing JSON data files
const fs = require ("fs");

function readJSON(filePath) {
    try {
        const data = fs.readFileSync(filePath,"utf8");
        const parsedData = JSON.parse(data);
        return parsedData;
    } catch(error) {
        throw error;
    }
}


function writeJSON(filePath,data) {
    try {
        const jsonData = JSON.stringify(data,null,2);
        fs.writeFileSync(filePath,jsonData,"utf8");
    }
    catch(error) {
        throw error;
    }
}

module.exports = {readJSON, writeJSON };
