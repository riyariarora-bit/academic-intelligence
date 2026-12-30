import 'dotenv/config';
import { pool } from './db.js';
const competencies=[
 ['ELEC-01','Electric charge and current','Explain electric charge and define electric current.'],
 ['ELEC-02','Potential difference and voltage','Explain potential difference and interpret voltage in a circuit.'],
 ['ELEC-03','Resistance','Describe resistance and factors affecting it.'],
 ['ELEC-04','Ohm’s law','Apply V = IR to calculate voltage, current and resistance.'],
 ['ELEC-05','Series and parallel circuits','Compare current, voltage and equivalent resistance in series and parallel circuits.'],
 ['ELEC-06','Electrical power and energy','Calculate electrical power and energy using appropriate units.']
];
const qs=[];
function add(c,prompt,correct,wrong1,tag1,wrong2,tag2,difficulty='easy',tol=null){qs.push({c,prompt,correct,options:[{value:correct,label:correct},{value:wrong1,label:wrong1,misconceptionTag:tag1},{value:wrong2,label:wrong2,misconceptionTag:tag2}],difficulty,tol});}
// Original draft questions for teacher review before being treated as reviewed assessment content.
add(0,'Electric current is best described as:','Rate of flow of electric charge','Amount of charge stored','current_is_stored_charge','Resistance to charge flow','current_is_resistance');
add(0,'The SI unit of electric current is:','ampere','volt','confuses_current_voltage','ohm','confuses_current_resistance');
add(0,'A current of 2 A means that:','2 coulombs pass a point each second','2 joules pass each second','confuses_charge_energy','2 volts pass each second','confuses_current_voltage');
add(0,'Which instrument measures current?','ammeter','voltmeter','swaps_meter_use','ohmmeter','confuses_current_resistance');
add(0,'If 12 C of charge passes in 3 s, current is:','4','36','multiplies_instead_of_divides','9','subtracts_values','medium',0.05);
add(0,'Conventional current direction is defined as the direction of:','positive charge flow','electron flow in metals','assumes_electron_direction','heat flow','confuses_current_heat');
add(0,'A circuit needs which condition for a steady current?','A closed conducting path and potential difference','An open switch','open_switch_allows_current','Only a resistor','resistor_alone_creates_current');
add(1,'Potential difference between two points is energy transferred per unit:','charge','time','confuses_power_definition','resistance','confuses_voltage_resistance');
add(1,'The SI unit of potential difference is:','volt','ampere','swaps_voltage_current','watt','confuses_voltage_power');
add(1,'Which instrument is connected in parallel to measure voltage?','voltmeter','ammeter','swaps_meter_use','fuse','confuses_meter_fuse');
add(1,'A 6 V battery provides how much energy per coulomb?','6 joules','1 joule','ignores_voltage_definition','6 coulombs','confuses_energy_charge');
add(1,'If 20 J is transferred to 4 C, potential difference is:','5','80','multiplies_instead_of_divides','16','subtracts_values','medium',0.05);
add(1,'An ideal voltmeter has:','Very high resistance','Very low resistance','uses_ammeter_property','Zero voltage always','voltmeter_zero_reading');
add(2,'Resistance is a measure of opposition to:','Electric current','Potential difference','confuses_voltage_resistance','Electrical power','confuses_power_resistance');
add(2,'The SI unit of resistance is:','ohm','ampere','swaps_resistance_current','volt','swaps_resistance_voltage');
add(2,'For a metallic wire, increasing its length generally:','Increases resistance','Decreases resistance','length_resistance_inverse','Has no effect','length_no_effect');
add(2,'For the same material and length, increasing cross-sectional area generally:','Decreases resistance','Increases resistance','area_resistance_direct','Has no effect','area_no_effect');
add(2,'Which change usually increases the resistance of a metal wire?','Increasing its temperature','Decreasing its temperature','temperature_effect_reversed','Making it shorter','length_effect_confusion');
add(2,'A resistor has 10 V across it and 2 A through it. Its resistance is:','5','20','multiplies_instead_of_divides','8','subtracts_values','medium',0.05);
add(2,'Two identical resistors made of the same material have equal length. The thicker wire has:','Lower resistance','Higher resistance','area_resistance_direct','Equal resistance','area_no_effect');
add(3,'Ohm’s law for an ohmic conductor at constant temperature is:','V = IR','V = I/R','divides_instead_of_multiplies','V = R/I','rearrangement_error');
add(3,'A 4 ohm resistor carries 3 A. Voltage is:','12','7','adds_instead_of_multiplies','1.33','divides_instead_of_multiplies','medium',0.05);
add(3,'A 12 V supply is connected across 6 ohms. Current is:','2','72','multiplies_instead_of_divides','18','adds_values','medium',0.05);
add(3,'If voltage doubles while resistance stays constant, current:','Doubles','Halves','inverse_current_voltage','Stays the same','current_independent_voltage');
add(3,'A graph of V against I for an ohmic resistor is:','A straight line through the origin','A horizontal line','voltage_independent_current','A circle','misreads_graph_shape');
add(3,'The gradient of a V-I graph for an ohmic resistor represents:','Resistance','Current','confuses_gradient_current','Power','confuses_gradient_power','medium');
add(3,'A 9 V battery drives 0.5 A through a component. Resistance is:','18','4.5','multiplies_instead_of_divides','9.5','adds_values','medium',0.05);
add(4,'In a series circuit, the current through each component is:','The same','Different in every component','series_current_divides','Always zero','series_current_zero');
add(4,'In a parallel circuit, the potential difference across each branch is:','The same','Divided according to branch order','parallel_voltage_divides','Always zero','parallel_voltage_zero');
add(4,'Two 3 ohm resistors in series have equivalent resistance:','6','1.5','series_resistance_reciprocal','3','series_resistance_unchanged','medium',0.05);
add(4,'Two 6 ohm resistors in parallel have equivalent resistance:','3','12','parallel_resistance_adds','6','parallel_resistance_unchanged','medium',0.05);
add(4,'Adding another resistor in series generally makes total resistance:','Increase','Decrease','series_resistance_decreases','Stay unchanged','series_resistance_unchanged');
add(4,'Adding another branch in parallel generally makes equivalent resistance:','Decrease','Increase','parallel_resistance_increases','Stay unchanged','parallel_resistance_unchanged');
add(4,'If one bulb in a simple series circuit is removed, the other bulb:','Goes out','Gets brighter','series_removal_brighter','Stays lit normally','series_path_ignored');
add(5,'Electrical power is the rate of transfer of:','Energy','Charge','confuses_energy_charge','Resistance','confuses_power_resistance');
add(5,'The SI unit of electrical power is:','watt','joule','confuses_power_energy','volt','confuses_power_voltage');
add(5,'For a DC component, electrical power can be calculated using:','P = VI','P = V/I','divides_instead_of_multiplies','P = I/V','inverse_formula');
add(5,'A device operates at 12 V and 2 A. Its power is:','24','6','divides_instead_of_multiplies','14','adds_values','medium',0.05);
add(5,'A 100 W lamp runs for 2 hours. Energy used is:','0.2 kWh','200 kWh','watt_hour_unit_error','50 kWh','divides_instead_of_multiplies','medium',0.01);
add(5,'One kilowatt-hour is a unit of:','Energy','Power','confuses_power_energy','Current','confuses_energy_current');
add(5,'If the same appliance runs for twice as long at the same power, energy used:','Doubles','Halves','energy_time_inverse','Stays the same','energy_time_independent');
const client=await pool.connect();
try { await client.query('BEGIN');
 for(let i=0;i<competencies.length;i++){const [code,name,description]=competencies[i];await client.query('INSERT INTO competencies(code,name,description,sort_order) VALUES($1,$2,$3,$4) ON CONFLICT(code) DO UPDATE SET name=EXCLUDED.name,description=EXCLUDED.description,sort_order=EXCLUDED.sort_order',[code,name,description,i]);}
 const ids=(await client.query('SELECT id,code FROM competencies')).rows; const map=new Map(ids.map(x=>[x.code,x.id]));
 const count=await client.query('SELECT COUNT(*)::int n FROM questions');
 if(count.rows[0].n===0){for(const q of qs){await client.query('INSERT INTO questions(competency_id,prompt,options,correct_answer,numeric_tolerance,difficulty) VALUES($1,$2,$3,$4,$5,$6)',[map.get(competencies[q.c][0]),q.prompt,JSON.stringify(q.options),q.correct,q.tol,q.difficulty]);}}
 await client.query('COMMIT'); console.log(`Seeded ${competencies.length} competencies and ${qs.length} original draft questions (teacher review required).`);
} catch(e){await client.query('ROLLBACK');throw e;} finally{client.release();await pool.end();}
