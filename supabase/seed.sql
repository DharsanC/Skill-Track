-- =========================================================================
-- Skill Track: 12-Week AI Engineer Learning Plan Seed Script
-- Automatically generated with exact verbatim data from AI_Engineer_12_Week_Learning_Plan.pdf
-- =========================================================================

-- Clear seed templates (if any exist)
TRUNCATE TABLE template_problems CASCADE;
TRUNCATE TABLE template_days CASCADE;
TRUNCATE TABLE template_projects CASCADE;
TRUNCATE TABLE template_weeks CASCADE;
TRUNCATE TABLE template_skills CASCADE;

-- Insert Template Skills
INSERT INTO template_skills (name, category, level, notes) VALUES ('Python Programming Foundations', 'Core Programming', 'Proficient', 'Variables, control flow, loops, data structures, functions');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Object-Oriented Programming (OOP)', 'Software Engineering', 'Proficient', 'Classes, objects, inheritance, polymorphism, encapsulation');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Data Structures & Algorithms (Core DSA)', 'Computer Science', 'Intermediate', 'Searching (linear/binary), sorting, stacks, queues, recursion');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Linear Algebra for AI', 'Mathematics', 'Intermediate', 'Vectors, matrices, dot products, matrix multiplication, transpositions, norms');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Calculus & Optimization', 'Mathematics', 'Intermediate', 'Derivatives, partial derivatives, gradients, gradient descent, loss functions');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Probability & Statistics', 'Mathematics', 'Intermediate', 'Descriptive statistics, variance, percentiles, conditional probability, Bayes'' theorem');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Data Manipulation (NumPy & Pandas)', 'Data Engineering', 'Intermediate', 'Array slicing, vectorization, DataFrames, cleaning, filtering, joins, aggregations');
INSERT INTO template_skills (name, category, level, notes) VALUES ('SQL & Relational Databases', 'Data Engineering', 'Intermediate', 'Queries, joins, aggregations, GROUP BY, HAVING, table schemas');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Exploratory Data Analysis & Visualization', 'Data Science', 'Intermediate', 'Matplotlib, distribution plots, boxplots, correlation and scatter analysis');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Supervised Machine Learning', 'Machine Learning', 'Intermediate', 'Linear/logistic regression, KNN, decision trees, random forests');
INSERT INTO template_skills (name, category, level, notes) VALUES ('ML Validation & Evaluation', 'Machine Learning', 'Intermediate', 'Confusion matrices, precision/recall/F1, ROC-AUC, cross-validation, train/val/test splits');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Overfitting Prevention & Regularization', 'Machine Learning', 'Intermediate', 'L1/L2 regularization, bias-variance tradeoff, tree pruning');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Unsupervised Learning & Clustering', 'Machine Learning', 'Intermediate', 'K-Means, elbow method, silhouette analysis, hierarchical clustering, DBSCAN');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Dimensionality Reduction (PCA)', 'Machine Learning', 'Intermediate', 'Principal Component Analysis, variance ratio, feature projection');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Feature Engineering & Preprocessing', 'Data Science', 'Intermediate', 'Scaling, imputation, categorical encoding, scikit-learn pipelines');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Deep Learning Foundations (PyTorch)', 'Deep Learning', 'Intermediate', 'Tensors, autograd, forward pass, backpropagation, optimizers (SGD, Adam)');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Neural Network Architectures', 'Deep Learning', 'Intermediate', 'MLPs, activation functions (ReLU, Sigmoid, Softmax), loss functions (MSE, Cross-Entropy)');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Model Training & Evaluation Loops', 'Deep Learning', 'Intermediate', 'DataLoaders, batch training, epochs, validation curves, learning curve diagnosis');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Natural Language Processing (NLP)', 'NLP & GenAI', 'Intermediate', 'Text normalization, tokenization, stemming/lemmatization, stop words, Bag of Words, TF-IDF');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Sequence Models & Attention', 'Deep Learning', 'Intermediate', 'RNN, LSTM intuition, attention mechanisms, self-attention and Transformer fundamentals');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Prompt Engineering & In-Context Learning', 'NLP & GenAI', 'Advanced', 'Zero-shot, few-shot, system prompts, constraints, structured JSON output');
INSERT INTO template_skills (name, category, level, notes) VALUES ('LLM API Integration & Robustness', 'AI Engineering', 'Advanced', 'API clients, error handling, rate limiting, temperature/top-p tuning, security');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Embeddings & Vector Search', 'AI Engineering', 'Advanced', 'Dense text embeddings, cosine similarity, vector stores, nearest-neighbor retrieval');
INSERT INTO template_skills (name, category, level, notes) VALUES ('Retrieval-Augmented Generation (RAG)', 'AI Engineering', 'Advanced', 'Chunking strategies, document parsing, metadata preservation, grounded synthesis, fallback handling');
INSERT INTO template_skills (name, category, level, notes) VALUES ('AI Backend Service Development (FastAPI)', 'Backend Engineering', 'Intermediate', 'FastAPI, Pydantic schemas, REST endpoints for AI, environment configuration');
INSERT INTO template_skills (name, category, level, notes) VALUES ('End-to-End AI Application Engineering', 'AI Engineering', 'Advanced', 'System design, evaluation datasets, qualitative error analysis, testing & production release');

-- Insert Template Weeks, Days, Problems, and Projects

-- WEEK 1: Python Foundations and Problem-Solving
WITH w1 AS (
  INSERT INTO template_weeks (week_number, title, weekly_goal, weekly_outcome)
  VALUES (1, 'Python Foundations and Problem-Solving', 'Write small, correct Python programs and become comfortable solving beginner coding problems.', 'Write small, correct Python programs.')
  RETURNING id
)
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (1, 1, 'Task 1 - Personalised Calculator', 'Create a menu-based calculator for addition, subtraction, multiplication and division using input, conditions and loops.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (1, 2, 'Task 2 - Number Analysis Tool', 'Accept a list of numbers and display the largest, smallest, sum, average and count of even/odd values.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (1, 3, 'Task 3 - Text Inspector', 'Accept a sentence and report its character count, word count, vowel count and reversed text using string/list concepts.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (1, 1, 'Day 1', 'Python setup, print(), comments, variables, input() and type conversion.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (1, 1, 1, 'Canteen Bill Input', 'A small canteen needs a simple bill-entry script. Read a customer''s name, item name, quantity and unit price, convert numeric inputs to the correct types, then print a clearly formatted bill.', 'All values are read from input; quantity and price are numeric; the output displays the entered details and calculated line amount.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (1, 1, 2, 'Daily Water Log', 'A user records the number of glasses of water consumed today. Read the user''s name and glass count, convert the count to an integer, and display a personalised summary.', 'The program accepts input, performs the conversion, and prints the correct personalised summary without using conditions or loops.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (1, 2, 'Day 2', 'Numeric/string/Boolean data types; arithmetic, comparison and logical operators.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (1, 2, 1, 'Delivery Charge Calculator', 'A local shop charges a fixed delivery fee plus a per-kilometre amount. Read distance and rates, calculate the total charge, and display the result.', 'Correct numeric conversions and arithmetic produce the expected total for whole-number and decimal inputs.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (1, 2, 2, 'Account Detail Validator', 'A registration form receives an age and an email-confirmation answer (yes/no). Convert the age, represent confirmation as a Boolean, and use comparison/logical operators to calculate and display simple validity flags.', 'The program correctly displays separate Boolean results for age threshold and confirmation; do not use if/else.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (1, 3, 'Day 3', 'if, elif, else; nested conditions and simple decision-making programs.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (1, 3, 1, 'Electricity Slab Estimate', 'Given a household''s units consumed, apply the supplied tariff bands and calculate the bill using conditional branches.', 'Boundary values at each tariff band are handled correctly; exactly one applicable pricing path is used.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (1, 3, 2, 'Support Ticket Priority', 'A support desk assigns priority from an issue''s severity (1–5) and whether service is unavailable. Use nested conditions to print Low, Medium, High or Critical according to a supplied decision rule.', 'Every valid combination maps to the specified priority; invalid severity is reported through a condition.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (1, 4, 'Day 4', 'for/while loops, range(), break and continue; loop tracing.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (1, 4, 1, 'Shift Attendance Counter', 'Read attendance status for a fixed number of employees and count present and absent entries using a loop.', 'The program processes the required number of entries and prints accurate totals.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (1, 4, 2, 'ATM PIN Attempts', 'Allow a customer up to three PIN attempts using a while loop. Stop immediately when the correct PIN is entered; otherwise report that attempts are exhausted.', 'The loop stops on success, never allows more than three attempts, and uses break appropriately.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (1, 5, 'Day 5', 'Strings: indexing, slicing, methods, formatting and character iteration.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (1, 5, 1, 'Order Reference Inspector', 'A warehouse receives reference codes with a fixed prefix and suffix. Extract the required sections using indexing/slicing, normalise case, and print a formatted summary.', 'Correct sections are extracted for valid codes; string methods and formatting are used without introducing list/dictionary concepts.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (1, 5, 2, 'Customer Feedback Counter', 'Given one feedback sentence, iterate through its characters and count vowels, spaces and punctuation-free alphabetic characters using string operations.', 'Counts match a manually checked sample; character iteration and string methods are used.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (1, 6, 'Day 6', 'Lists, tuples, sets and dictionaries; add, update, remove, search and iterate.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (1, 6, 1, 'Inventory Update', 'A shop stores product quantities in a dictionary. Process a small sequence of add, update, remove and search operations, then display the final inventory.', 'Each operation changes the correct key/value; missing-key searches are handled; final contents are accurate.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (1, 6, 2, 'Unique Attendee Register', 'Given a list of event attendees, preserve the original order in a list while using a set to identify unique names; also count each name with a dictionary.', 'Output includes the ordered unique attendee list and correct per-name frequencies; use only the day''s collection concepts.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (1, 7, 'Day 7 - Mini Tasks / Projects', 'Weekly Synthesis and Practical Project Implementation.', '["Mini Project 1 completed","Mini Project 2 completed","Mini Project 3 completed","Code reviewed and documented"]'::jsonb);

-- WEEK 2: Intermediate Python, Functions, OOP and Core DSA
WITH w2 AS (
  INSERT INTO template_weeks (week_number, title, weekly_goal, weekly_outcome)
  VALUES (2, 'Intermediate Python, Functions, OOP and Core DSA', 'Organise code into reusable functions and classes, work with files, and solve common beginner/intermediate problems.', 'Organise reusable code, work with files/classes and practise core DSA.')
  RETURNING id
)
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (2, 1, 'Task 1 - Contact Book', 'Build a command-line contact book using functions, dictionaries, classes and file storage. Add, search, update and delete contacts.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (2, 2, 'Task 2 - Expense Tracker', 'Create an expense tracker that stores date, category and amount in a file; handle invalid input with exceptions and show category totals.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (2, 3, 'Task 3 - Library Mini-System', 'Use classes and inheritance to represent books and users; support issue/return operations and store basic records in a file.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (2, 1, 'Day 1', 'Functions, parameters, return values, local/global scope and reusable code.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (2, 1, 1, 'Reusable Invoice Functions', 'A small business needs invoice calculations for multiple orders. Write functions that accept item price and quantity, return the line total, and return a final invoice total from supplied line totals.', 'Functions use parameters and return values; local variables are used correctly; repeated calculations are not duplicated.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (2, 1, 2, 'Temperature Conversion Service', 'Create reusable functions to convert Celsius to Fahrenheit and Fahrenheit to Celsius. Support positional/default arguments and demonstrate that local variables do not unintentionally modify global state.', 'Both conversions return correct values and scope is explained through a short code comment.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (2, 2, 'Day 2', 'Argument types, lambda, modules/imports and virtual environments.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (2, 2, 1, 'Shipment Fee Rules', 'A courier tool calculates a fee from weight and an optional priority surcharge. Implement a function using positional, keyword, default and variable-length arguments; use a lambda to apply a simple per-item adjustment.', 'Calls demonstrate each argument style; lambda output is correct; reusable logic is placed in an importable module.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (2, 2, 2, 'Reusable Tax Module', 'Create a small module containing tax-rate constants and a calculation function. Import it into a separate script and run it inside a project virtual environment.', 'The second script imports and uses the module successfully; project dependencies/environment instructions are documented.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (2, 3, 'Day 3', 'Exception handling and file read/write/append operations.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (2, 3, 1, 'Fault-Tolerant Expense Entry', 'Read expense amount and category from user input. Handle invalid numeric input with try/except, write valid records to a text or CSV file, and append subsequent entries.', 'Invalid input does not crash the program or get written; valid entries persist and can be read back.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (2, 3, 2, 'Daily Sensor Log Reader', 'Read a text file containing one numeric sensor reading per line. Handle a missing file and malformed lines, report valid readings, and use else/finally appropriately.', 'The program distinguishes file errors from invalid records and closes resources reliably.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (2, 4, 'Day 4', 'Classes, objects, __init__, attributes, methods and encapsulation.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (2, 4, 1, 'Bank Account Object', 'Create a BankAccount class with an initializer, balance attribute and deposit/withdraw methods. Protect balance updates through methods and reject invalid amounts.', 'Two independent objects maintain separate balances; methods enforce the stated rules; internal state is not changed directly by caller code.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (2, 4, 2, 'Device Registry', 'Model a registered device with serial number, owner and status. Instantiate multiple devices and add methods to update status and display a device summary.', 'Constructor values initialise each object; methods update only the selected instance; object state is demonstrated.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (2, 5, 'Day 5', 'Inheritance, polymorphism, recursion; implement simple class hierarchies.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (2, 5, 1, 'Employee Payroll Hierarchy', 'Create a base Employee class and two specialised employee classes with different salary calculation methods. Call the same method on each object to demonstrate polymorphism.', 'Subclass behaviour differs appropriately while sharing a common interface; inheritance is used rather than duplicated class structure.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (2, 5, 2, 'Recursive Package Counter', 'A warehouse stores nested package counts represented as nested lists. Write a recursive function that counts all numeric package units.', 'The recursive function handles nested and empty lists and returns the correct total without using loops as a substitute for recursion.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (2, 6, 'Day 6', 'Linear/binary search, simple sorting, stack/queue basics and Git workflow.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (2, 6, 1, 'Warehouse SKU Lookup', 'Implement linear search for an unsorted SKU list and binary search for a sorted SKU list. Return the matching position or a clear not-found result.', 'Both searches work on present and absent values; binary search is only applied to sorted input.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (2, 6, 2, 'Service Desk Queue', 'Use a queue to process support requests in arrival order and a stack to reverse the most recent sequence of completed actions. Include a simple sorting exercise for request priorities and commit the work to Git.', 'Queue is FIFO, stack is LIFO, sorting order is correct, and the repository contains meaningful commits and a README.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (2, 7, 'Day 7 - Mini Tasks / Projects', 'Weekly Synthesis and Practical Project Implementation.', '["Mini Project 1 completed","Mini Project 2 completed","Mini Project 3 completed","Code reviewed and documented"]'::jsonb);

-- WEEK 3: Mathematics for AI: Linear Algebra, Statistics and Probability
WITH w3 AS (
  INSERT INTO template_weeks (week_number, title, weekly_goal, weekly_outcome)
  VALUES (3, 'Mathematics for AI: Linear Algebra, Statistics and Probability', 'Understand the mathematical ideas that appear in datasets, machine learning models and model training.', 'Understand mathematical foundations used in datasets and model training.')
  RETURNING id
)
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (3, 1, 'Task 1 - Dataset Statistics Notebook', 'Given a small numeric dataset, calculate mean, median, mode, range, variance and standard deviation; explain what each value tells you.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (3, 2, 'Task 2 - Vector and Matrix Practice', 'Create a notebook that performs vector addition, dot product, matrix transpose and matrix multiplication on small examples.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (3, 3, 'Task 3 - Gradient Descent Demonstration', 'Use a simple one-variable function and manually/code-wise show how repeated gradient updates move toward a minimum.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (3, 1, 'Day 1', 'Scalars, vectors, matrices, dimensions, vector addition and scalar multiplication.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (3, 1, 1, 'Sensor Calibration Vectors', 'Two sensors produce readings represented as equal-length vectors. Add their readings element-wise and multiply one vector by a calibration scalar.', 'Vector dimensions are checked before operations; resulting vector values are correct.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (3, 1, 2, 'Batch Shape Inspector', 'Represent a small batch of customer measurements as a matrix. Report rows, columns and dimensions, then form a linear combination of two compatible vectors.', 'Shapes and dimensions are described correctly; only scalar/vector/matrix concepts from this day are used.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (3, 2, 'Day 2', 'Dot product, norms, matrix addition/multiplication and transpose.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (3, 2, 1, 'Product Match Score', 'Represent product attributes and customer preferences as vectors. Calculate their dot product and vector norms to compare two candidate products.', 'Dot products and norms are calculated correctly and vector lengths are compatible.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (3, 2, 2, 'Production Matrix Calculator', 'Two factories report production in same-shaped matrices. Add the matrices, transpose one report, and multiply compatible small matrices to combine production and allocation values.', 'Matrix dimensions are validated; addition, transpose and multiplication results are correct.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (3, 3, 'Day 3', 'Mean, median, mode, range, variance, standard deviation and percentiles.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (3, 3, 1, 'Delivery-Time Summary', 'Given a week''s delivery times, calculate mean, median, mode, range, variance, standard deviation and a requested percentile.', 'Each statistic is calculated correctly and the chosen variance convention is stated.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (3, 3, 2, 'Quality-Control Outlier Review', 'Given a small batch of measured product weights, calculate summary statistics and identify unusually distant observations using the supplied percentile/outlier rule.', 'Summary values and percentile-based observations are reported accurately; no ML or dataframe tools are required.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (3, 4, 'Day 4', 'Probability rules, conditional probability, independence and Bayes'' theorem.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (3, 4, 1, 'Defective Batch Probability', 'A supplier has two factories with known production shares and defect rates. Calculate the probability that a randomly selected item is defective and the conditional probability that a defective item came from each factory.', 'Total probability and conditional probability are applied correctly; events are defined clearly.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (3, 4, 2, 'Medical Screening Reasoning', 'Given prevalence, sensitivity and specificity for a screening test, calculate the probability that a person actually has the condition after a positive result using Bayes'' theorem.', 'Bayes'' theorem is set up with the correct prior and likelihood values; result is interpreted without confusing sensitivity with positive predictive probability.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (3, 5, 'Day 5', 'Functions, slope, derivatives and partial derivatives; interpret simple graphs.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (3, 5, 1, 'Cooling Rate Analysis', 'A machine''s temperature is modelled by a supplied function of time. Calculate the slope between two observations and differentiate the function to estimate the instantaneous rate at a specified time.', 'Average slope and derivative-based instantaneous rate are distinguished and calculated correctly.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (3, 5, 2, 'Two-Input Cost Sensitivity', 'A production cost is represented by a supplied two-variable function. Calculate its partial derivatives at a specified operating point and explain how each input affects cost locally.', 'Both partial derivatives are correct and interpreted with respect to their own variables.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (3, 6, 'Day 6', 'Loss functions, gradients and gradient descent using small numerical examples.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (3, 6, 1, 'Prediction Error Calculator', 'Given actual and predicted values for a tiny dataset, calculate a supplied loss function and its gradient with respect to the model parameter.', 'Loss and gradient calculations follow the supplied formula and use the same parameter value.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (3, 6, 2, 'One-Parameter Calibration Update', 'A calibration parameter has a supplied differentiable loss function. Starting from an initial parameter and learning rate, perform two gradient-descent updates and show each intermediate value.', 'Each update uses the previous parameter and correct gradient; the direction and effect of the learning rate are explained.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (3, 7, 'Day 7 - Mini Tasks / Projects', 'Weekly Synthesis and Practical Project Implementation.', '["Mini Project 1 completed","Mini Project 2 completed","Mini Project 3 completed","Code reviewed and documented"]'::jsonb);

-- WEEK 4: Data Analysis with NumPy, Pandas, SQL and Visualisation
WITH w4 AS (
  INSERT INTO template_weeks (week_number, title, weekly_goal, weekly_outcome)
  VALUES (4, 'Data Analysis with NumPy, Pandas, SQL and Visualisation', 'Load, inspect, clean and understand a dataset before using it for machine learning.', 'Load, inspect, clean and understand datasets.')
  RETURNING id
)
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (4, 1, 'Task 1 - Student Dataset Cleaning', 'Use a provided/small student dataset to inspect columns, handle missing values, remove duplicates and export a cleaned CSV.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (4, 2, 'Task 2 - Student Performance EDA', 'Use Pandas and visualisations to compare marks/attendance by subject or category; write five evidence-based observations.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (4, 3, 'Task 3 - SQL College Records Practice', 'Create two or three related tables and solve a set of SELECT, aggregate, GROUP BY and JOIN questions. Keep the work focused on SQL and data querying.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (4, 1, 'Day 1', 'NumPy arrays, dimensions, indexing, slicing and vectorised calculations.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (4, 1, 1, 'Sensor Array Slice', 'A monitoring device stores readings in a NumPy array. Extract a requested time window using slicing, inspect shape/dimensions and calculate a vectorised calibration adjustment.', 'Selected values and resulting shape are correct; calculation is vectorised rather than manually iterated.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (4, 1, 2, 'Branch-wise Stock Matrix', 'A retailer stores stock counts by branch and product in a 2D array. Retrieve a branch row, a product column and calculate row-wise or column-wise totals using NumPy aggregation.', 'Indexing, slicing and aggregation return correct dimensions and totals.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (4, 2, 'Day 2', 'Pandas Series/DataFrames; load CSV and inspect rows, columns, types and summary statistics.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (4, 2, 1, 'Customer CSV Audit', 'Load a customer CSV into a DataFrame and report its row count, column count, column names, dtypes and first/last records.', 'CSV loads correctly and the requested structural information is reported using DataFrame inspection methods.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (4, 2, 2, 'Clinic Visit Snapshot', 'Load a small visit dataset and produce descriptive statistics for numeric columns. Identify which columns are numeric versus categorical from their dtypes.', 'Summary statistics and dtype classifications match the loaded data; no cleaning or grouping is required.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (4, 3, 'Day 3', 'Filter, sort, create columns, handle missing values and remove duplicates.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (4, 3, 1, 'Late Shipment Cleanup', 'Filter shipments later than a stated threshold, sort by delay, create a delay-category column, handle missing delay values using a stated rule and remove duplicate records.', 'Filtering, sorting, column creation, missing-value handling and duplicate removal are all demonstrated and row counts are reported.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (4, 3, 2, 'Student Record Correction', 'Given student records with missing attendance and duplicate IDs, apply the supplied missing-value rule, remove duplicate rows and select students meeting a marks condition.', 'Cleaned records satisfy the rules and the before/after row counts are shown.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (4, 4, 'Day 4', 'GroupBy, aggregation, merge/join and basic feature preparation.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (4, 4, 1, 'Regional Sales Summary', 'Group sales by region and product category, calculate total and average sales, and sort the resulting summary.', 'GroupBy aggregations match manual checks on a small sample; grouping keys and aggregate columns are clear.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (4, 4, 2, 'Order-Customer Merge', 'Merge an orders DataFrame with a customer DataFrame using their common customer key, then create a simple per-order derived column.', 'The join type and key are correct, unmatched rows behave as expected, and the derived column is accurate.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (4, 5, 'Day 5', 'SQL SELECT, WHERE, ORDER BY, GROUP BY, HAVING, aggregates and joins.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (4, 5, 1, 'Retail Revenue Query Set', 'Write SQL queries to select orders, filter by date/status, sort by amount, group revenue by category and use HAVING to return categories above a supplied total.', 'Queries use the requested SQL clauses correctly and return expected rows on a small test table.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (4, 5, 2, 'College Join Report', 'Given Students and Enrolments tables with primary/foreign keys, write a join query to list each student''s enrolments and an aggregate query for enrolment counts per course.', 'Join keys are correct; aggregate counts are grouped correctly; no Pandas operations are used.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (4, 6, 'Day 6', 'Matplotlib charts and exploratory data analysis: distributions, relationships and outliers.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (4, 6, 1, 'Call-Centre Distribution Review', 'Plot a histogram of call durations and a box plot to inspect distribution and possible outliers. Describe what each chart reveals.', 'Both plots use the correct field and axes; observations refer to visible distribution/outlier patterns.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (4, 6, 2, 'Marketing Relationship Check', 'Create a scatter plot for advertising spend versus sales and a bar chart of sales by channel. Write three observations supported by the charts.', 'Charts use appropriate variables and labels; observations are evidence-based and do not claim causation.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (4, 7, 'Day 7 - Mini Tasks / Projects', 'Weekly Synthesis and Practical Project Implementation.', '["Mini Project 1 completed","Mini Project 2 completed","Mini Project 3 completed","Code reviewed and documented"]'::jsonb);

-- WEEK 5: Machine Learning Foundations and Supervised Learning
WITH w5 AS (
  INSERT INTO template_weeks (week_number, title, weekly_goal, weekly_outcome)
  VALUES (5, 'Machine Learning Foundations and Supervised Learning', 'Understand the ML workflow and train your first classical machine-learning models.', 'Understand the ML workflow and train classical supervised models.')
  RETURNING id
)
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (5, 1, 'Task 1 - House Price Prediction', 'Use a small tabular dataset to train a linear regression model and predict house prices. Report the features and target.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (5, 2, 'Task 2 - Student Pass/Fail Classifier', 'Train a logistic regression or KNN model using a small student dataset to classify pass/fail. Keep the task to supervised classification.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (5, 3, 'Task 3 - Decision Tree vs Random Forest', 'Train both models on the same classification dataset and compare their predictions and basic evaluation results.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (5, 1, 'Day 1', 'AI/ML/DL distinctions, learning types, features, labels and end-to-end ML workflow.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (5, 1, 1, 'Loan Workflow Classification', 'For a loan dataset, identify the samples, features and target label, then classify the task as supervised learning and explain the inference input/output.', 'Features and target are separated correctly; explanation uses only learning-type and workflow concepts.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (5, 1, 2, 'Equipment Failure Use-Case Map', 'Given three scenarios—predicting machine failure, grouping similar machines without labels, and learning actions from rewards—classify each as supervised, unsupervised or reinforcement learning and outline its input/output.', 'Each scenario is mapped to the correct learning type with a concise workflow description.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (5, 2, 'Day 2', 'Regression vs classification; train/test split and baseline models.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (5, 2, 1, 'Rental Price or Occupancy?', 'Given two business requests—predict a rental price and predict whether a unit will be occupied—identify regression versus classification, define target variables and select a simple baseline.', 'Task types and target representations are correct; baseline is clearly stated.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (5, 2, 2, 'Fair Holdout Split', 'Given a labelled dataset, separate features and target and create a train/test split. Train a simple baseline and report its predictions on the held-out rows.', 'Test data is not used for fitting; features/target and baseline predictions are shown separately.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (5, 3, 'Day 3', 'Linear regression: fit a model, predict values and inspect residuals.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (5, 3, 1, 'Used-Car Price Estimate', 'Train a linear regression model on a small used-car dataset using supplied numeric features. Predict the price for one new car and report its residuals on test examples.', 'Model is fitted, predictions are numeric, and residuals are actual minus predicted values.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (5, 3, 2, 'Utility Consumption Forecast', 'Fit a linear regression model to predict household electricity use from one supplied feature. Compare actual and predicted values for several records and identify the largest residual.', 'Predictions and residuals are computed correctly; interpretation stays within linear regression.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (5, 4, 'Day 4', 'Logistic regression and KNN for classification; compare their behaviour.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (5, 4, 1, 'Customer Churn Flag', 'Train logistic regression on a small labelled churn dataset, produce class probabilities and classify customers using the default threshold.', 'Model fits and returns probabilities/classes; labels are correctly encoded for the task.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (5, 4, 2, 'Nearest Support Category', 'Train KNN on a small labelled dataset of support tickets represented by numeric features. Predict categories for new examples and compare behaviour with logistic regression on the same data.', 'KNN uses distance-based neighbours; comparison is based on predictions/behaviour, not advanced evaluation metrics.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (5, 5, 'Day 5', 'Decision trees, splitting, depth and overfitting intuition.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (5, 5, 1, 'Warranty Claim Decision Tree', 'Train a decision tree to classify warranty claims using a small tabular dataset. Inspect the first few decision splits and explain how the tree reaches a prediction.', 'Tree is fitted; split rules are inspected and linked to a prediction; depth is controlled.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (5, 5, 2, 'Tree Depth Experiment', 'Train decision trees with two different maximum depths on the same training data. Compare their decision complexity and observe whether the deeper tree appears to memorise examples.', 'Both trees use the same data; depth difference is explicit; observations are tied to tree complexity.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (5, 6, 'Day 6', 'Random forests and scikit-learn workflow: preprocessing, fit, predict and save a model.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (5, 6, 1, 'Machine Downtime Classifier', 'Train a Random Forest classifier on a supplied equipment dataset using the scikit-learn fit/predict workflow. Apply the provided basic preprocessing and save the trained model.', 'Preprocessing is applied, model is fitted and used for prediction, and the saved model can be loaded for inference.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (5, 6, 2, 'Model Choice Trial', 'Fit a decision tree and random forest on the same small dataset. Compare their predictions for a fixed set of records and save the selected model.', 'Both estimators follow fit/predict; comparison uses the same records; model persistence works.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (5, 7, 'Day 7 - Mini Tasks / Projects', 'Weekly Synthesis and Practical Project Implementation.', '["Mini Project 1 completed","Mini Project 2 completed","Mini Project 3 completed","Code reviewed and documented"]'::jsonb);

-- WEEK 6: ML Evaluation, Validation and Model Improvement
WITH w6 AS (
  INSERT INTO template_weeks (week_number, title, weekly_goal, weekly_outcome)
  VALUES (6, 'ML Evaluation, Validation and Model Improvement', 'Judge whether a model performs well, recognise common modelling mistakes and improve a reliable workflow.', 'Evaluate models, recognise modelling mistakes and improve workflows.')
  RETURNING id
)
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (6, 1, 'Task 1 - Model Evaluation Report', 'Take one Week 5 model and produce a confusion matrix, accuracy, precision, recall and F1 report; explain which metric is most meaningful.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (6, 2, 'Task 2 - Overfitting Investigation', 'Train a decision tree with different depth settings and compare training vs test performance to observe overfitting.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (6, 3, 'Task 3 - Clean ML Pipeline', 'Build a scikit-learn Pipeline with the appropriate preprocessing and one model; evaluate it using a train/test split or cross-validation.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (6, 1, 'Day 1', 'Confusion matrix; calculate accuracy, precision, recall and F1 by hand.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (6, 1, 1, 'Fraud Alert Scorecard', 'Given actual and predicted fraud labels for a set of transactions, construct the confusion matrix and calculate accuracy, precision, recall and F1.', 'TP, FP, TN and FN are placed correctly and all four metrics are calculated from the matrix.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (6, 1, 2, 'Clinic Screening Metric', 'Given a confusion matrix for a screening model, calculate precision and recall and explain which one better reflects the stated priority of missing as few positive cases as possible.', 'Metrics are correct and the chosen metric is justified using the scenario''s stated cost of errors.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (6, 2, 'Day 2', 'ROC curve/AUC and threshold trade-offs; regression metrics MAE, MSE, RMSE and R².', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (6, 2, 1, 'Alert Threshold Comparison', 'Given predicted probabilities and true labels, compare two classification thresholds and describe how the ROC curve/AUC represents threshold trade-offs.', 'Positive/negative predictions are recalculated at both thresholds; explanation correctly connects threshold changes to trade-offs.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (6, 2, 2, 'Forecast Error Report', 'For a set of actual and predicted house prices, calculate MAE, MSE, RMSE and R-squared using the supplied values or library functions.', 'All regression metrics are calculated on the same observations and interpreted in context.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (6, 3, 'Day 3', 'Train/validation/test split, cross-validation and model selection.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (6, 3, 1, 'Model Selection Without Test Leakage', 'Given a small dataset and two candidate models, create train/validation/test partitions, select a model using validation results and use the test set only for final assessment.', 'Test data is held back until selection is complete; each split''s role is documented.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (6, 3, 2, 'Fold Stability Check', 'Evaluate two candidate classifiers using cross-validation and compare their fold scores and average performance.', 'Same folds are used for both candidates; mean and variation of scores inform the selection.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (6, 4, 'Day 4', 'Overfitting, underfitting, bias/variance and regularisation.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (6, 4, 1, 'Training-Test Gap Diagnosis', 'Given training and test scores for several models, label each as likely overfit, underfit or better balanced and justify the diagnosis.', 'Diagnosis follows the train/test pattern and avoids relying on a single score alone.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (6, 4, 2, 'Regularisation Strength Trial', 'Train a supplied model with two L1/L2 regularisation strengths and compare model complexity and validation performance.', 'Only the regularisation setting changes; observations connect penalty strength to complexity/performance.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (6, 5, 'Day 5', 'Class imbalance, data leakage, feature selection and safe preprocessing.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (6, 5, 1, 'Rare Event Dataset Review', 'Inspect an imbalanced transaction dataset, report class proportions and apply one basic handling strategy from the lesson. Explain why accuracy alone may mislead.', 'Class distribution is reported and the chosen handling approach is tied to the imbalance.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (6, 5, 2, 'Leakage Audit', 'Review a workflow in which scaling and feature selection were performed before the train/test split. Identify the leakage point and rewrite the order so preprocessing is fitted only on training data.', 'Leakage is located precisely; corrected order prevents test information from influencing preprocessing.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (6, 6, 'Day 6', 'Pipelines and introductory hyperparameter tuning; compare model results systematically.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (6, 6, 1, 'Reusable Classification Pipeline', 'Build a scikit-learn Pipeline containing the day''s appropriate preprocessing and one classifier. Evaluate it using a train/test split.', 'Preprocessing and estimator are inside the pipeline; evaluation uses held-out data.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (6, 6, 2, 'Small Parameter Search', 'Tune a small set of model hyperparameters using the introductory search method and compare the selected configuration with the default.', 'Search space is limited and explicit; selection uses validation/cross-validation rather than the final test set.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (6, 7, 'Day 7 - Mini Tasks / Projects', 'Weekly Synthesis and Practical Project Implementation.', '["Mini Project 1 completed","Mini Project 2 completed","Mini Project 3 completed","Code reviewed and documented"]'::jsonb);

-- WEEK 7: Unsupervised Learning and Feature Engineering
WITH w7 AS (
  INSERT INTO template_weeks (week_number, title, weekly_goal, weekly_outcome)
  VALUES (7, 'Unsupervised Learning and Feature Engineering', 'Discover structure in unlabelled data and prepare useful features for model training.', 'Discover structure in unlabelled data and prepare features.')
  RETURNING id
)
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (7, 1, 'Task 1 - Customer Segmentation', 'Apply K-Means to a small customer dataset using selected numeric features; visualise and describe the clusters.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (7, 2, 'Task 2 - PCA Visual Exploration', 'Scale a small numeric dataset, apply PCA and plot the first two components; describe the variance information.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (7, 3, 'Task 3 - Feature Preparation Exercise', 'Prepare a raw tabular dataset by imputing missing values, encoding categories and scaling numeric columns. Do not add a new model beyond this week''s preprocessing concepts.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (7, 1, 'Day 1', 'Unsupervised learning; K-Means algorithm, centroids and clustering workflow.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (7, 1, 1, 'Store Visitor Segments', 'Apply K-Means to a small unlabelled dataset of store visits using two numeric features. Report cluster assignments and centroids.', 'No target labels are used; cluster assignments and centroid values are reported.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (7, 1, 2, 'Machine Usage Groups', 'Run K-Means on machine usage measurements and describe each cluster using its centroid values.', 'Clustering workflow is followed and groups are described from the numeric centroids, not invented labels.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (7, 2, 'Day 2', 'Choosing K with elbow method; silhouette score intuition and cluster interpretation.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (7, 2, 1, 'Choose Customer Segment Count', 'Run K-Means for several K values on a customer dataset, plot inertia for an elbow review and choose a defensible K.', 'Elbow plot is generated from the same data; selected K is justified by the curve.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (7, 2, 2, 'Cluster Quality Comparison', 'Calculate or inspect silhouette scores for two candidate K values and compare what the scores suggest about cluster separation.', 'Scores correspond to the stated K values and interpretation reflects higher/lower separation quality without overclaiming.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (7, 3, 'Day 3', 'Hierarchical clustering and DBSCAN concepts; compare when they may be useful.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (7, 3, 1, 'Product Similarity Dendrogram', 'Apply hierarchical clustering to a small set of product measurements and produce a dendrogram. Describe which items merge first.', 'Distance-based merges are read correctly from the dendrogram; no supervised labels are introduced.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (7, 3, 2, 'Noisy GPS Stop Clusters', 'Apply DBSCAN to a small coordinate-like numeric dataset with dense groups and noise. Identify core/noise points and explain the role of its parameters.', 'Core/noise identification follows the chosen parameters; comparison with hierarchical clustering stays conceptual.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (7, 4, 'Day 4', 'PCA and dimensionality reduction intuition; explained variance concept.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (7, 4, 1, 'Compress Sensor Features', 'Scale a small numeric sensor dataset, apply PCA and project it onto the first two components. Report explained variance.', 'Scaling precedes PCA; two-component output and explained variance are reported correctly.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (7, 4, 2, 'Visualise Customer Profiles', 'Apply PCA to a small multi-feature customer dataset and plot the first two components, describing the information retained and lost.', 'Projection uses PCA; interpretation refers to explained variance rather than claiming the plot preserves all information.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (7, 5, 'Day 5', 'Feature engineering, categorical encoding, scaling and imputation.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (7, 5, 1, 'Prepare a Loan Application Table', 'Create one meaningful derived feature from supplied columns, one-hot encode a categorical field, scale numeric fields and impute missing values.', 'Each transformation is applied to the intended column type; missing-value strategy and scaling method are stated.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (7, 5, 2, 'Clinic Data Encoding', 'Given numeric and categorical patient-visit fields with missing entries, choose and apply suitable imputation, ordinal/one-hot encoding and standardisation or normalisation.', 'Transformations are appropriate to the column types; output is model-ready and transformation choices are documented.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (7, 6, 'Day 6', 'Combine preprocessing steps in a pipeline; inspect how features affect model behaviour.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (7, 6, 1, 'Reusable Feature Preparation Pipeline', 'Build a preprocessing pipeline that imputes missing numeric/categorical values, encodes categories and scales numeric columns.', 'All preprocessing steps are composed in a reproducible pipeline and fitted on the supplied training data.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (7, 6, 2, 'Feature Impact Comparison', 'Prepare two versions of a small dataset with and without one engineered feature, then inspect how the transformed feature values differ and explain the expected effect on model inputs.', 'Comparison isolates the feature change; explanation is limited to feature representation and preparation, not introducing a new model.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (7, 7, 'Day 7 - Mini Tasks / Projects', 'Weekly Synthesis and Practical Project Implementation.', '["Mini Project 1 completed","Mini Project 2 completed","Mini Project 3 completed","Code reviewed and documented"]'::jsonb);

-- WEEK 8: Deep Learning Foundations with PyTorch
WITH w8 AS (
  INSERT INTO template_weeks (week_number, title, weekly_goal, weekly_outcome)
  VALUES (8, 'Deep Learning Foundations with PyTorch', 'Understand how neural networks learn and implement a basic neural network using PyTorch.', 'Understand neural-network learning and implement a basic network.')
  RETURNING id
)
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (8, 1, 'Task 1 - Tensor Operations Notebook', 'Use PyTorch tensors to practise creation, shape inspection, indexing, arithmetic and basic autograd.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (8, 2, 'Task 2 - Fashion-MNIST Classifier', 'Build and train a small feed-forward neural network on Fashion-MNIST; report test accuracy and loss.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (8, 3, 'Task 3 - Training Experiment', 'Train the same small network with two learning rates or optimisers and compare the loss curves. Keep the experiment to the network and training concepts covered this week.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (8, 1, 'Day 1', 'Neurons, weights, biases, layers, forward pass and simple network calculations.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (8, 1, 1, 'Single-Neuron Demand Estimate', 'Given input values, weights and a bias for a neuron predicting demand, calculate the weighted sum and show the forward-pass output before activation.', 'Weighted sum and bias are combined correctly; inputs and weights are aligned.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (8, 1, 2, 'Two-Layer Signal Pass', 'Given a tiny network''s weights and biases, calculate the output of the first layer and pass it to the next layer.', 'Layer-by-layer forward calculations are correct and dimensions are compatible.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (8, 2, 'Day 2', 'Activation functions and output layers; choose suitable loss functions.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (8, 2, 1, 'Activation Output Table', 'For supplied neuron values, calculate ReLU, sigmoid, tanh and softmax outputs and compare their ranges/behaviour.', 'Activation functions are applied correctly and softmax outputs sum to approximately one.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (8, 2, 2, 'Choose the Output and Loss', 'For two supplied tasks—numeric temperature prediction and multi-class equipment classification—select an appropriate output activation and MSE or cross-entropy loss.', 'Choices match regression versus classification and are justified using the day''s concepts.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (8, 3, 'Day 3', 'Backpropagation intuition, gradients, gradient descent, SGD and Adam.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (8, 3, 1, 'Trace a Parameter Update', 'Given a simple network parameter, its gradient and learning rate, calculate one gradient-descent update and explain how the error signal moves backward.', 'Updated parameter is correct and explanation distinguishes forward pass from backward gradient flow.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (8, 3, 2, 'Optimizer Behaviour Comparison', 'Given a short conceptual training scenario, compare how batch gradient descent, SGD and Adam update parameters and identify which optimiser is being described.', 'Descriptions correctly distinguish the three update approaches without introducing unrelated optimisers.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (8, 4, 'Day 4', 'PyTorch tensors, shapes, operations, autograd and device basics.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (8, 4, 1, 'Tensor Shape Repair', 'Create PyTorch tensors representing a batch of sensor data, inspect their shapes, and correct a shape mismatch before an element-wise operation.', 'Tensor shapes are printed and compatible operations execute; mismatch is explained.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (8, 4, 2, 'Autograd Gradient Check', 'Create a tensor with gradient tracking, compute a simple scalar expression and use autograd to obtain its gradient. Identify the device used.', 'Gradient matches the analytic result; tensor/device information is reported.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (8, 5, 'Day 5', 'Build a small neural network; define model, loss function and optimiser.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (8, 5, 1, 'Equipment State Classifier', 'Build a small feed-forward PyTorch network for a supplied binary equipment-state dataset. Define the model, loss function and optimiser.', 'Model forward pass returns the expected output shape; loss and optimiser are connected correctly.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (8, 5, 2, 'Numeric Energy Predictor', 'Create a small PyTorch network for a numeric energy prediction task and run one forward pass plus loss calculation on a tiny batch.', 'Output shape matches target shape; MSE loss is calculated; model stays within the taught architecture.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (8, 6, 'Day 6', 'Create a training/evaluation loop with batches, epochs and validation.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (8, 6, 1, 'Train a Small Defect Classifier', 'Create a Dataset/DataLoader and train the week''s small network for several epochs. Record training loss and evaluate on validation data.', 'Loop iterates over batches and epochs; optimizer steps occur during training; validation is separate.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (8, 6, 2, 'Learning-Curve Review', 'Train the same network for a chosen number of epochs and record training and validation loss. Identify whether the curves suggest overfitting.', 'Both loss histories are recorded; conclusion is based on the observed curves and validation concept.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (8, 7, 'Day 7 - Mini Tasks / Projects', 'Weekly Synthesis and Practical Project Implementation.', '["Mini Project 1 completed","Mini Project 2 completed","Mini Project 3 completed","Code reviewed and documented"]'::jsonb);

-- WEEK 9: Natural Language Processing and Transformer Basics
WITH w9 AS (
  INSERT INTO template_weeks (week_number, title, weekly_goal, weekly_outcome)
  VALUES (9, 'Natural Language Processing and Transformer Basics', 'Process text data, build a simple NLP model and understand the key ideas behind Transformers.', 'Process text, build a simple NLP model and understand Transformer ideas.')
  RETURNING id
)
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (9, 1, 'Task 1 - Text Cleaning Toolkit', 'Write a Python program that cleans text, tokenises it and applies stop-word removal or lemmatisation.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (9, 2, 'Task 2 - Sentiment Classifier', 'Build a small positive/negative sentiment classifier using TF-IDF and a classical ML model; report its evaluation metrics.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (9, 3, 'Task 3 - Sentence Similarity Finder', 'Represent a small collection of sentences using an available embedding method or TF-IDF vectors and return the most similar sentence for a query.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (9, 1, 'Day 1', 'NLP workflow, text cleaning, normalisation and tokenisation.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (9, 1, 1, 'Customer Review Normaliser', 'Clean a set of customer reviews by lowercasing, removing specified punctuation and normalising whitespace, then tokenise each review.', 'Output is consistently normalised and token boundaries match the stated rules.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (9, 1, 2, 'Support Message Token Audit', 'Given raw support messages, compare tokens before and after the specified cleaning operations and report token counts.', 'Token counts are accurate and each preprocessing change is traceable.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (9, 2, 'Day 2', 'Stop-word removal, stemming, lemmatisation and text preparation decisions.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (9, 2, 1, 'Search Query Preparation', 'Prepare a set of product-search queries by removing specified stop words and applying stemming or lemmatisation. Compare the resulting tokens.', 'Stop-word list and chosen normalisation method are applied consistently; outputs are compared accurately.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (9, 2, 2, 'Review Text Normalisation Choice', 'For a supplied set of customer review terms, apply stemming and lemmatisation and identify where the outputs differ.', 'Both transformations are demonstrated and differences are described without introducing vectorisation.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (9, 3, 'Day 3', 'Bag of Words and TF-IDF; convert text into numerical features.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (9, 3, 1, 'Ticket Vocabulary Matrix', 'Build a Bag of Words representation for a small collection of support tickets and display the vocabulary and document-term counts.', 'Vocabulary is consistent across documents and count vectors align with it.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (9, 3, 2, 'News Article TF-IDF', 'Create TF-IDF vectors for a few short article snippets and identify terms that receive relatively high weights in particular documents.', 'TF-IDF matrix is generated correctly and interpretation reflects term importance within the collection.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (9, 4, 'Day 4', 'Build a basic text classifier/sentiment model using classical ML features.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (9, 4, 1, 'Restaurant Review Sentiment', 'Train a basic positive/negative sentiment classifier using the day''s text features and a classical ML model. Predict sentiment for unseen reviews.', 'Text is transformed into the taught feature representation; model is fitted and returns sentiment predictions.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (9, 4, 2, 'Support Ticket Category', 'Train a basic text classifier to assign one of a few support categories using the same classical text-feature workflow.', 'Labels and text features are aligned; predictions are produced for held-out examples.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (9, 5, 'Day 5', 'Word/sentence embeddings, cosine similarity and semantic matching.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (9, 5, 1, 'FAQ Semantic Match', 'Represent a small set of FAQ sentences with an available embedding method and use cosine similarity to return the closest match for a query.', 'Vectors are comparable and the highest cosine similarity is selected correctly.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (9, 5, 2, 'Similar Complaint Finder', 'Calculate cosine similarity between supplied word/sentence vectors for customer complaints and rank the most similar pair.', 'Cosine similarity is calculated correctly; ranking follows the scores.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (9, 6, 'Day 6', 'RNN/LSTM overview, attention, self-attention and Transformer fundamentals.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (9, 6, 1, 'Context Dependency Explanation', 'Given short sentences where a word''s meaning depends on earlier words, explain how an RNN/LSTM processes sequence context and what limitation attention addresses.', 'Explanation accurately covers sequence context and attention''s role without implementing an unstudied architecture.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (9, 6, 2, 'Self-Attention Walkthrough', 'For a tiny supplied token sequence and illustrative attention-weight matrix, identify which tokens attend to which others and describe the high-level Transformer flow.', 'Attention weights are interpreted correctly and the explanation stays at the conceptual level taught.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (9, 7, 'Day 7 - Mini Tasks / Projects', 'Weekly Synthesis and Practical Project Implementation.', '["Mini Project 1 completed","Mini Project 2 completed","Mini Project 3 completed","Code reviewed and documented"]'::jsonb);

-- WEEK 10: Generative AI, LLMs and Prompt Engineering
WITH w10 AS (
  INSERT INTO template_weeks (week_number, title, weekly_goal, weekly_outcome)
  VALUES (10, 'Generative AI, LLMs and Prompt Engineering', 'Understand how to use large language models responsibly and integrate an LLM API into a small application.', 'Use LLMs responsibly and integrate an LLM API.')
  RETURNING id
)
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (10, 1, 'Task 1 - Prompt Comparison Lab', 'Create three prompt versions for one fixed task (zero-shot, one-shot and few-shot); compare clarity, correctness and output consistency.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (10, 2, 'Task 2 - Structured Information Extractor', 'Use an LLM API to extract a few fields from supplied text into JSON, then validate the fields and handle invalid output.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (10, 3, 'Task 3 - FAQ Answering Prototype', 'Build a small Python program that answers questions from a fixed FAQ text supplied in the prompt. Add a fallback when the information is not present; do not use vector databases or RAG yet.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (10, 1, 'Day 1', 'Generative AI, LLMs, tokens, context windows, inference and next-token prediction.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (10, 1, 1, 'Token Budget Estimator', 'Given three prompts and their token counts, determine which fit a supplied context-window limit and explain why word count is not an exact token count.', 'Token totals are compared to the stated limit and context-window implications are explained.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (10, 1, 2, 'Next-Token Prediction Trace', 'Given a short sequence and candidate next-token probabilities, identify the most likely next token and describe the inference step.', 'Selection follows the supplied probabilities and explanation correctly describes next-token generation.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (10, 2, 'Day 2', 'Pretraining vs fine-tuning vs prompting; high-level Transformer/LLM concepts.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (10, 2, 1, 'Adapt a Support Assistant', 'For a support chatbot requirement, decide whether pretraining, fine-tuning or prompting is being described in three proposed approaches and justify the choice.', 'Each approach is classified accurately using the taught distinctions.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (10, 2, 2, 'LLM Lifecycle Explanation', 'A team asks how a pretrained LLM responds to a prompt. Explain the high-level Transformer/LLM role and next-token prediction without adding implementation details outside the day''s scope.', 'Explanation distinguishes pretraining from inference and describes the high-level generation process.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (10, 3, 'Day 3', 'Prompt design: clear task, context, constraints, examples and zero/one/few-shot methods.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (10, 3, 1, 'Rewrite a Vague Refund Prompt', 'Turn a vague refund-support prompt into a precise prompt with task, policy context, constraints and a required output format. Include one example.', 'Prompt contains all required elements and the example demonstrates the expected response.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (10, 3, 2, 'Compare Prompting Styles', 'For a fixed product-description task, create zero-shot, one-shot and few-shot prompts and compare the outputs for consistency.', 'All three prompt styles address the same task; examples are included only in the latter two as appropriate.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (10, 4, 'Day 4', 'Temperature, top-p, output length and how generation settings affect responses.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (10, 4, 1, 'Stable Policy Response Settings', 'Choose temperature, top-p and output-length settings for a policy-answering assistant where consistency and concise responses are important. Explain the trade-offs.', 'Settings are justified using the day''s generation-control concepts; no API integration is required.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (10, 4, 2, 'Creative Description Settings', 'Compare two supplied generation configurations for a creative product-description task and predict how temperature/top-p/output length may affect response variation.', 'Comparison correctly explains likely effects without claiming deterministic output.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (10, 5, 'Day 5', 'Structured JSON output, schema validation, hallucinations, grounding and human review.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (10, 5, 1, 'Structured Warranty Extractor', 'Prompt an LLM to extract product, purchase date and warranty status into JSON. Validate required fields and reject malformed or missing-field output.', 'Output is parsed and checked against the stated schema; invalid responses are handled explicitly.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (10, 5, 2, 'Grounded Policy Answer Review', 'Give an LLM a short supplied policy and an answer containing one unsupported claim. Identify the unsupported statement and require a grounded answer with uncertainty where needed.', 'Unsupported content is identified; revised response uses only supplied facts and flags missing information.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (10, 6, 'Day 6', 'Call an LLM API from Python; manage keys securely, parse responses and handle errors.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (10, 6, 1, 'LLM FAQ API Client', 'Write a Python client that sends a prompt to an LLM API, reads the response and displays it. Load the API key from an environment variable rather than hardcoding it.', 'Request/response flow works; key is not committed or printed; response text is parsed.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (10, 6, 2, 'Resilient API Request', 'Extend a small LLM API script to handle an authentication failure, rate limit or missing response with clear error handling.', 'Expected errors are caught and reported clearly; the program does not expose the secret key.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (10, 7, 'Day 7 - Mini Tasks / Projects', 'Weekly Synthesis and Practical Project Implementation.', '["Mini Project 1 completed","Mini Project 2 completed","Mini Project 3 completed","Code reviewed and documented"]'::jsonb);

-- WEEK 11: RAG, Embeddings, Vector Search and AI Backend APIs
WITH w11 AS (
  INSERT INTO template_weeks (week_number, title, weekly_goal, weekly_outcome)
  VALUES (11, 'RAG, Embeddings, Vector Search and AI Backend APIs', 'Build a basic retrieval-augmented generation workflow and expose it through a Python API.', 'Build a basic RAG workflow and expose it through a Python API.')
  RETURNING id
)
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (11, 1, 'Task 1 - Document Chunking and Search', 'Load one or more text/PDF documents, split them into chunks with metadata, create embeddings and retrieve relevant chunks for sample queries.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (11, 2, 'Task 2 - Mini RAG Question Answering', 'Connect retrieved chunks to an LLM and answer questions grounded only in the supplied documents. Include source/page references and a ''not found'' fallback.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (11, 3, 'Task 3 - RAG FastAPI Service', 'Expose the Week 11 RAG question-answering function through a FastAPI POST endpoint with request validation and clear error responses. Keep the interface API-only; frontend integration is outside this week''s scope.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (11, 1, 'Day 1', 'RAG architecture, document loading, text extraction and metadata.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (11, 1, 1, 'Document Intake Register', 'Load a small collection of text/PDF documents, extract their text and attach document name and page/source metadata to each extracted item.', 'Text and source metadata remain associated; unreadable or missing documents are reported.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (11, 1, 2, 'Knowledge Source Inventory', 'Given several internal policy documents, create an ingestion summary showing each document''s extracted text length and metadata fields needed for later retrieval.', 'Every source is represented and metadata is retained; no chunking or embedding is introduced yet.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (11, 2, 'Day 2', 'Chunking, overlap and preserving source/page information.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (11, 2, 1, 'Policy Chunk Builder', 'Split a supplied policy document into chunks using a chosen chunk size and overlap. Preserve source name and page information on every chunk.', 'Chunk boundaries follow the chosen settings and metadata is preserved for every chunk.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (11, 2, 2, 'Chunk Strategy Comparison', 'Create two chunk sets from the same document using different chunk sizes/overlap values. Compare whether important sentences remain together and note redundancy.', 'Comparison is based on actual chunk outputs; trade-offs between context and redundancy are described.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (11, 3, 'Day 3', 'Embeddings, cosine similarity and vector-store basics.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (11, 3, 1, 'FAQ Embedding Similarity', 'Generate embeddings for a small set of FAQ passages and a query, calculate cosine similarity and rank passages.', 'Embeddings are generated consistently and passages are ranked by cosine similarity.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (11, 3, 2, 'Vector Store Operations', 'Store a small set of text embeddings with IDs and metadata in the taught vector-store option. Demonstrate add, retrieve and basic lookup operations.', 'Stored IDs and metadata can be retrieved; vector-store operations are demonstrated.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (11, 4, 'Day 4', 'Retrieve top-k relevant chunks and inspect retrieval quality.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (11, 4, 1, 'Maintenance Manual Retrieval', 'For a technician query, retrieve the top-k chunks from an indexed manual and display their source/page metadata.', 'Top-k results are ranked and source metadata is visible for each result.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (11, 4, 2, 'Retrieval Relevance Audit', 'Run several queries against a small document collection, inspect retrieved chunks and label each as relevant or irrelevant to the query.', 'Relevance judgements are tied to the query and returned chunk; poor retrieval cases are identified.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (11, 5, 'Day 5', 'Pass retrieved context to an LLM; ground answers and return source references.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (11, 5, 1, 'Grounded HR Policy Answer', 'Pass retrieved HR-policy chunks to an LLM and instruct it to answer only from that context. Include source references and a not-found fallback.', 'Answer is grounded in retrieved text, references are returned, and unsupported questions trigger the fallback.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (11, 5, 2, 'RAG Failure Diagnosis', 'Given a query, irrelevant retrieved passages and an incorrect generated answer, identify how retrieval quality caused the failure and revise the context-grounding instruction.', 'Failure is traced to retrieved context; revised prompt constrains the answer to supplied passages.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (11, 6, 'Day 6', 'FastAPI routes, Pydantic request/response models and connect the RAG function to an endpoint.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (11, 6, 1, 'Study Search POST Endpoint', 'Create a FastAPI POST route that accepts a question using a Pydantic request model, calls the existing RAG function and returns an answer plus source references.', 'Request/response models validate fields and endpoint connects to the existing retrieval function.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (11, 6, 2, 'RAG API Error Handling', 'Add clear API responses for missing input, empty retrieval results and a failed RAG call. Read required configuration from environment variables.', 'Each failure path returns a clear response; configuration is not hardcoded; frontend work is not added.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (11, 7, 'Day 7 - Mini Tasks / Projects', 'Weekly Synthesis and Practical Project Implementation.', '["Mini Project 1 completed","Mini Project 2 completed","Mini Project 3 completed","Code reviewed and documented"]'::jsonb);

-- WEEK 12: Capstone: Build, Evaluate and Present an AI Application
WITH w12 AS (
  INSERT INTO template_weeks (week_number, title, weekly_goal, weekly_outcome)
  VALUES (12, 'Capstone: Build, Evaluate and Present an AI Application', 'Combine the skills learned in Weeks 1–11 into one coherent, tested and documented AI project.', 'Combine previously learned skills into a tested, documented AI project.')
  RETURNING id
)
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (12, 1, 'Task 1 - AI Student Learning Assistant', 'Build a focused assistant using the Student Skill Gap Analyzer idea: accept a learner''s skill profile and return a structured list of strengths and skill gaps. Use only methods already studied (Python/data processing and an LLM API or a simple ML model).');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (12, 2, 'Task 2 - Document-Based Study Assistant', 'Create a small RAG application that answers questions from a limited set of study notes, returns source references and handles questions that are not answered by the documents.');
INSERT INTO template_projects (week_number, project_number, title, description)
VALUES (12, 3, 'Task 3 - Final Evaluation and Portfolio Release', 'Prepare a test set, evaluate the chosen AI feature, fix at least two observed issues, document architecture/setup/limitations and publish the project repository with a short demo. This is a release task for the same capstone, not a new technology topic.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (12, 1, 'Day 1', 'Choose a real problem, define users, scope, requirements and measurable success criteria.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (12, 1, 1, 'Capstone Problem Brief', 'Choose a real, bounded problem for a defined user group. Write the user problem, intended outcome, inputs, outputs, in-scope features and measurable success criteria.', 'Brief identifies one target user group, a testable outcome and explicit scope boundaries.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (12, 1, 2, 'Acceptance Criteria Draft', 'Convert the chosen problem into at least five observable acceptance criteria, including one condition that defines when the AI feature should decline or return no result.', 'Criteria are measurable and directly tied to the defined requirements; no implementation is added.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (12, 2, 'Day 2', 'Draw the architecture and prepare the data/document sources; define API contracts.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (12, 2, 1, 'Architecture Blueprint', 'Draw the proposed frontend, backend, data store, AI service and external model components for the selected application. Label how information flows between them.', 'Every required component and its connections are shown; the diagram matches the project scope.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (12, 2, 2, 'Input/Output Contract', 'Define the request and response fields for the capstone API and list the data/document sources the system will use.', 'Contract includes field names, expected types and basic validation expectations; sources are identified.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (12, 3, 'Day 3', 'Implement the core AI workflow using a method already learned (ML, LLM or RAG).', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (12, 3, 1, 'Core Workflow Implementation', 'Implement the selected core feature using only a method already covered in Weeks 1–11: a classical ML model, an LLM API workflow or a RAG pipeline.', 'Workflow accepts the defined input, performs the chosen AI method and returns the defined output; no new AI technique is introduced.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (12, 3, 2, 'Core Workflow Edge Case', 'Run the same core workflow with a representative edge case such as an empty/unknown query or an input with missing required information, and implement the behaviour already specified in the project requirements.', 'Edge case follows the stated requirement and does not introduce an unrelated technology.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (12, 4, 'Day 4', 'Connect the AI workflow to backend routes and required data storage; validate inputs.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (12, 4, 1, 'Backend Integration', 'Connect the implemented AI workflow to the planned backend route and required data-store operations. Keep request and response fields consistent with the API contract.', 'Route calls the real workflow; required data operations succeed; response shape matches the contract.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (12, 4, 2, 'Input Validation Pass', 'Add validation for missing, malformed and out-of-range inputs using the backend validation approach already learned.', 'Invalid requests are rejected with clear responses and valid requests reach the AI workflow.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (12, 5, 'Day 5', 'Test normal and failure cases; evaluate output quality and record limitations.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (12, 5, 1, 'Capstone Test Matrix', 'Write and execute tests for valid, invalid, empty and unexpected inputs, covering normal and failure paths.', 'Tests record input, expected behaviour, actual result and pass/fail status.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (12, 5, 2, 'AI Quality Evaluation', 'Create a small evaluation set with expected behaviour for the selected AI feature, score its outputs and document at least two limitations or failure patterns.', 'Evaluation uses explicit expected behaviour; observed failures and limitations are evidence-based.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (12, 6, 'Day 6', 'Refine the project, document setup/architecture/results and prepare a short demo.', '["Concepts understood","Problem 1 done","Problem 2 done","Tested and explained"]'::jsonb);
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (12, 6, 1, 'Fix and Re-Test', 'Use test/evaluation findings to fix at least two observed issues, then rerun the affected tests and record before/after results.', 'At least two issues have a documented fix and passing re-test evidence.');
INSERT INTO template_problems (week_number, day_number, problem_number, title, scenario, complete_when)
VALUES (12, 6, 2, 'Release-Ready Explanation', 'Prepare the README with setup, architecture, model/method choice, evaluation results and limitations; prepare a short demo explaining the user problem and workflow.', 'Another developer can follow the setup instructions; demo explains what the system does and what it cannot do.');
INSERT INTO template_days (week_number, day_number, title, concepts, checklist)
VALUES (12, 7, 'Day 7 - Mini Tasks / Projects', 'Weekly Synthesis and Practical Project Implementation.', '["Mini Project 1 completed","Mini Project 2 completed","Mini Project 3 completed","Code reviewed and documented"]'::jsonb);
