import { useState } from "react";

function Counter(props) {
  // Create a state variable called 'count', starting at 0
  const [count, setCount] = useState(0);

  return (
    <div
      style={{ border: "1px solid gray", padding: "10px", margin: "10px 0" }}
    >
      <h2>{props.name}</h2>
      <p>Current count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Click to count</button>
    </div>
  );
}

export default Counter;
