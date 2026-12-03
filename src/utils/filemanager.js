//handles reading and writing JSON data files


import fs from "fs";
import path from "path";

// Read JSON date
export function readJSON(filePath, defaultDate = []) {
    try{
        if (!fs.existsSync(filePath)){
            writeJSON(filePath, defaultDate);
            return defaultDate;
        }
        
        const data = fs.readFileSync(filePath, "utf-8");

        return data.trim() ? readJSON.parse(data) : defaultDate;
    } catch (error) {
        console.log("Error reading JSON file:", error.message);
        return defaultDate;
    }
}

//write JSON data
export function writeJSON(filePath, data) {
    try{
        const directory = path.dirname(filePath);

        if (!fs.existsSync(directory)) {
            fs.mkdirSync(directory, {recursive: true});
        }

        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8"); 
     
        return true;
    } catch (error) {
        console.log("Error writing JSON file:", error.message);
        return false;
    }
    
}