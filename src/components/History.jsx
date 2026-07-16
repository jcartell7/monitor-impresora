import React from "react";

export default function History({history}){

    return(

        <div className="card">

            <h2>

                Historial

            </h2>

            <div className="history">

                {

                    history.length===0 &&

                    <p>

                        Sin eventos

                    </p>

                }

                {

                    history.map((item,index)=>(

                        <div

                            key={index}

                            className={`history-item ${item.type}`}

                        >

                            <span>

                                {item.time}

                            </span>

                            <p>

                                {item.msg}

                            </p>

                        </div>

                    ))

                }

            </div>

        </div>

    )

}